import {
	type Agent,
	AppBskyFeedPost,
	type ComAtprotoRepoApplyWrites,
	ComAtprotoRepoGetRecord,
	type ComAtprotoRepoStrongRef,
} from "@atproto/api";
import { TID } from "@atproto/common-web";
import { cidForLex } from "@atproto/lex-cbor";
import { lexParse } from "@atproto/lex-json";
import { type APIMessage, MessageType } from "discord-api-types/v10";
import { type Embed, groupAttachments, prepareEmbeds } from "./media.js";
import { splitText } from "./split.js";
import { formatText, type MessageText, type PostText } from "./text.js";
import { uploadVideo, type VideoAgent } from "./video.js";

const COLLECTION = "app.bsky.feed.post" as const;
const MAXIMUM_LEFTOVER_REPLIES = 100 as const;

export type Message = MessageText &
	Pick<APIMessage, "id" | "type" | "timestamp" | "attachments" | "embeds">;

type MirrorAgent = VideoAgent & Pick<Agent, "assertDid" | "uploadBlob">;

export function planThread(message: Message, guildId: string) {
	if (message.type !== MessageType.Default && message.type !== MessageType.Reply) {
		throw new Error("Only ordinary messages and replies can be mirrored.");
	}

	const parts = splitText(formatText(message, guildId));
	const { length: embedCount } = groupAttachments(message.attachments);

	if (parts.length === 0 && embedCount === 0) {
		throw new Error("Nothing to post after removing Discord formatting.");
	}

	while (parts.length < embedCount) {
		parts.push({ text: "", facets: [] });
	}

	return parts;
}

// Retries must find the same root after a Worker restart.
function postKey({ id, timestamp }: Message, index: number) {
	const messageId = BigInt(id);
	const clockId = Number(messageId % 1_024n);
	const microseconds = Date.parse(timestamp) * 1_000 + Number((messageId / 1_024n) % 1_000n);
	return TID.fromTime(microseconds + index, clockId).toString();
}

async function createWrites(repo: string, message: Message, parts: PostText[], embeds: Embed[]) {
	const writes: ComAtprotoRepoApplyWrites.Create[] = [];
	const time = Date.parse(message.timestamp);
	let root: ComAtprotoRepoStrongRef.Main | undefined;
	let parent: ComAtprotoRepoStrongRef.Main | undefined;

	for (const [index, { text, facets }] of parts.entries()) {
		const rkey = postKey(message, index);

		const value: AppBskyFeedPost.Record = {
			$type: COLLECTION,
			// Bluesky doesn't define the order of posts that share a time.
			createdAt: new Date(time + index).toISOString(),
			text,
			langs: ["en"],
		};

		if (facets.length > 0) {
			value.facets = facets;
		}

		if (root && parent) {
			value.reply = { root, parent };
		}

		const embed = embeds[index];

		if (embed) {
			value.embed = embed;
		}

		const validation = AppBskyFeedPost.validateRecord(value);

		if (!validation.success) {
			throw validation.error;
		}

		writes.push({
			$type: "com.atproto.repo.applyWrites#create",
			collection: COLLECTION,
			rkey,
			value,
		});

		if (index + 1 < parts.length) {
			// Serialise blob references first so the reply CID matches the stored record.
			const cid = await cidForLex(lexParse(JSON.stringify(value)));
			parent = { uri: `at://${repo}/${COLLECTION}/${rkey}`, cid: cid.toString() };
			root ??= parent;
		}
	}

	return writes;
}

async function deleteLeftoverReplies(agent: MirrorAgent, repo: string, message: Message) {
	const { data } = await agent.com.atproto.repo.listRecords({
		repo,
		collection: COLLECTION,
		cursor: postKey(message, 0),
		reverse: true,
		limit: MAXIMUM_LEFTOVER_REPLIES,
	});

	const replyKeys = new Set(
		Array.from({ length: MAXIMUM_LEFTOVER_REPLIES }, (_, index) => postKey(message, index + 1)),
	);

	const writes: ComAtprotoRepoApplyWrites.Delete[] = [];

	for (const { uri } of data.records) {
		const rkey = uri.slice(uri.lastIndexOf("/") + 1);

		if (replyKeys.has(rkey)) {
			writes.push({
				$type: "com.atproto.repo.applyWrites#delete",
				collection: COLLECTION,
				rkey,
			});
		}
	}

	if (writes.length > 0) {
		await agent.com.atproto.repo.applyWrites({ repo, writes });
	}
}

export async function mirror(
	agent: MirrorAgent,
	message: Message,
	guildId: string,
	images?: ImagesBinding,
) {
	const repo = agent.assertDid;
	const rootKey = postKey(message, 0);
	const url = `https://bsky.app/profile/${repo}/post/${rootKey}`;

	try {
		await agent.com.atproto.repo.getRecord({ repo, collection: COLLECTION, rkey: rootKey });
		return `Already mirrored. <${url}>`;
	} catch (error) {
		if (!(error instanceof ComAtprotoRepoGetRecord.RecordNotFoundError)) {
			throw error;
		}
	}

	const parts = planThread(message, guildId);

	// Deleting a post also deletes its media, even if the same files have just been uploaded again.
	await deleteLeftoverReplies(agent, repo, message);

	const embeds = await prepareEmbeds(
		message.attachments,
		message.embeds,
		{
			async image(data, encoding) {
				const response = await agent.uploadBlob(data, { encoding });
				return response.data.blob;
			},
			video: (video) => uploadVideo(agent, video),
		},
		images,
	);

	const writes = await createWrites(repo, message, parts, embeds);
	await agent.com.atproto.repo.applyWrites({ repo, validate: true, writes });
	return `Mirrored to Bluesky. <${url}>`;
}
