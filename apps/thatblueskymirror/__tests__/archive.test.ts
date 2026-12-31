import { deepEqual, doesNotMatch, equal, ok } from "node:assert/strict";
import { readFile } from "node:fs/promises";
import process from "node:process";
import { test } from "node:test";
import { AppBskyFeedPost, RichText } from "@atproto/api";
import { type APIMessage, MessageType } from "discord-api-types/v10";
import { planThread } from "../source/mirror.js";
import { formatText, type PostText } from "../source/text.js";

function linksAndTags(part: PostText) {
	return [...new RichText(part).segments()]
		.filter((segment) => segment.facet)
		.map(({ text, facet }) => ({ text, features: facet?.features }));
}

const archive = process.env.DISCORD_ARCHIVE;
if (archive) {
	test("Replays the Discord JSONL export locally without fetching media or publishing.", async (t) => {
		const lines = (await readFile(archive, "utf8")).trim().split("\n");
		let messages = 0;
		let rejections = 0;
		let threads = 0;
		let posts = 0;
		for (const line of lines) {
			const message = JSON.parse(line) as APIMessage;
			if (message.type === MessageType.ChannelPinnedMessage) {
				continue;
			}

			const guildId = "123456789012345678";
			let parts: PostText[];

			try {
				parts = planThread(message, guildId);
			} catch (error) {
				if (!(error instanceof Error && error.name === "Error")) {
					throw error;
				}

				rejections++;
				t.diagnostic(`${message.id}: ${error.message}`);
				continue;
			}

			const source = formatText(message, guildId);
			const joined = parts
				.map((part) => part.text)
				.filter(Boolean)
				.join(" ");
			equal(joined.replaceAll(/\s+/gu, " "), source.text.replaceAll(/\s+/gu, " "), message.id);
			deepEqual(parts.flatMap(linksAndTags), linksAndTags(source), message.id);
			doesNotMatch(joined, /<(?:a?:\w+:|@!?|@&|#|t:)\d+/, message.id);
			for (const part of parts) {
				ok(part.text || message.attachments.length > 0, message.id);
				const result = AppBskyFeedPost.validateRecord({
					$type: "app.bsky.feed.post",
					createdAt: new Date(message.timestamp).toISOString(),
					...part,
				});
				ok(result.success, message.id);
			}

			messages++;
			if (parts.length > 1) {
				threads++;
			}
			posts += parts.length;
		}
		ok(messages > 0);
		t.diagnostic(
			`${messages} messages, ${threads} threads, ${posts} posts, ${rejections} rejected, ${lines.length - messages - rejections} pin notices skipped`,
		);
	});
}
