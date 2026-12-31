import { deepEqual, equal, match, ok, rejects, throws } from "node:assert/strict";
import { test } from "node:test";
import {
	Agent,
	AppBskyEmbedImages,
	AppBskyEmbedVideo,
	AppBskyFeedPost,
	type ComAtprotoRepoApplyWrites,
	BlobRef,
	RichText,
} from "@atproto/api";
import { cidForLex } from "@atproto/lex-cbor";
import { type JsonValue, jsonToLex, lexParse } from "@atproto/lex-json";
import { MessageType } from "discord-api-types/v10";
import sharp from "sharp";
import { mirror, planThread } from "../source/mirror.js";

const repo = "did:plc:abcdefghijklmnopqrstuvwx";
const source = {
	id: "1587908138068086877",
	type: MessageType.Default,
	timestamp: "2019-06-07T18:23:11.529000+00:00",
	mentions: [],
	embeds: [],
	attachments: [],
	content: "A new season. 🌸",
};
const createdAt = "2019-06-07T18:23:11.529Z";
const attachment = {
	id: "1",
	filename: "example.png",
	url: "https://cdn.discordapp.com/attachments/1/1/example.png",
	proxy_url: "",
	size: 10,
};

const dispatchUrl = new URL("https://pds.example.org");

function createAgent(fetchHandler: (path: string, init: RequestInit) => Promise<Response>) {
	return Object.assign(new Agent({ did: repo, fetchHandler }), { dispatchUrl });
}

function server() {
	const calls: string[] = [];
	const batches: ComAtprotoRepoApplyWrites.InputSchema[] = [];
	const records = new Map<string, AppBskyFeedPost.Record>();
	const agent = createAgent(async (path, init) => {
		const url = new URL(path, "https://bsky.invalid");
		calls.push(url.pathname.split(".").at(-1)!);
		if (url.pathname === "/xrpc/com.atproto.repo.uploadBlob") {
			const bytes = await new Response(init?.body).bytes();
			return Response.json({
				blob: {
					$type: "blob",
					ref: { $link: "bafkreihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku" },
					mimeType: new Headers(init?.headers).get("content-type"),
					size: bytes.length,
				},
			});
		}
		if (url.pathname === "/xrpc/com.atproto.repo.getRecord") {
			const key = url.searchParams.get("rkey")!;
			const value = records.get(key);
			if (value) {
				return Response.json({ uri: `at://${repo}/app.bsky.feed.post/${key}`, value });
			}
			return Response.json({ error: "RecordNotFound" }, { status: 400 });
		}
		if (url.pathname === "/xrpc/com.atproto.server.getServiceAuth") {
			equal(url.searchParams.get("aud"), `did:web:${dispatchUrl.hostname}`);
			equal(url.searchParams.get("lxm"), "com.atproto.repo.uploadBlob");
			return Response.json({ token: "service-token" });
		}
		if (url.pathname === "/xrpc/com.atproto.repo.listRecords") {
			equal(url.searchParams.get("reverse"), "true");
			const cursor = url.searchParams.get("cursor")!;
			const later = [...records].filter(([key]) => key > cursor);
			later.sort(([a], [b]) => (a < b ? -1 : 1));
			return Response.json({
				records: later.map(([key, value]) => ({
					uri: `at://${repo}/app.bsky.feed.post/${key}`,
					cid: "bafyreihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku",
					value,
				})),
			});
		}
		equal(url.pathname, "/xrpc/com.atproto.repo.applyWrites");
		const body = JSON.parse(await new Response(init?.body).text(), (_, value: JsonValue) => {
			if (value && typeof value === "object" && "$type" in value && value.$type === "blob") {
				return BlobRef.asBlobRef(jsonToLex(value));
			}
			return value;
		}) as ComAtprotoRepoApplyWrites.InputSchema;
		batches.push(body);
		equal(body.repo, repo);
		for (const write of body.writes) {
			if (write.$type === "com.atproto.repo.applyWrites#delete") {
				ok(records.delete(write.rkey));
				continue;
			}
			equal(body.validate, true);
			ok(write.$type === "com.atproto.repo.applyWrites#create");
			equal(write.collection, "app.bsky.feed.post");
			ok(write.rkey);
			match(write.rkey, /^[234567abcdefghij][234567a-z]{12}$/);
			ok(!records.has(write.rkey));
			const validated = AppBskyFeedPost.validateRecord(write.value);
			ok(validated.success);
			records.set(write.rkey, validated.value);
		}
		return Response.json({});
	});
	return { agent, records, batches, calls };
}

test("Passes the original UTC timestamp through the real SDK, with a link back to the new post.", async () => {
	const { agent, records } = server();
	const result = await mirror(agent, source, "123");
	const [key, post] = [...records][0]!;
	equal(result, `Mirrored to Bluesky. <https://bsky.app/profile/${repo}/post/${key}>`);
	deepEqual(post, {
		$type: "app.bsky.feed.post",
		text: source.content,
		langs: ["en"],
		createdAt,
	});
});

test("Prepares one transaction, chaining each reply to the last and the original root.", async () => {
	const { agent, batches, records } = server();
	const content = Array.from({ length: 4 }, (_, i) => `Part ${i + 1} ${"a".repeat(170)}.`).join(
		"\n\n",
	);
	await mirror(agent, { ...source, content }, "123");
	equal(batches.length, 1);
	equal(records.size, 4);
	const refs: { uri: string; cid: string }[] = [];
	for (const [key, post] of records) {
		equal(Date.parse(post.createdAt), Date.parse(createdAt) + refs.length);
		equal(post.text, content.split("\n\n")[refs.length]);
		if (refs.length > 0) {
			deepEqual(post.reply, { root: refs[0], parent: refs.at(-1) });
		} else {
			equal(post.reply, undefined);
		}
		refs.push({
			uri: `at://${repo}/app.bsky.feed.post/${key}`,
			cid: (await cidForLex(lexParse(JSON.stringify(post)))).toString(),
		});
	}
});

test("A retry and an edit both find the existing root without writing a second thread.", async () => {
	const { agent, batches } = server();
	const original = await mirror(agent, source, "123");
	const pdf = { ...attachment, filename: "rules.pdf" };
	for (const message of [
		source,
		{ ...source, content: "Edited later" },
		{ ...source, attachments: [pdf] },
	]) {
		const again = await mirror(agent, message, "123");
		equal(again, original.replace("Mirrored to Bluesky", "Already mirrored"));
	}
	equal(batches.length, 1);
});

test("Deleting only the root lets the message be mirrored again without touching other posts.", async () => {
	const { agent, batches, records } = server();
	const content = `${"a".repeat(200)}.\n\n${"b".repeat(200)}.`;
	await mirror(agent, { ...source, content }, "123");
	const other = { ...source, id: (BigInt(source.id) + 1n).toString(), content };
	await mirror(agent, other, "123");
	const rootKey = records.keys().next().value!;
	const root = { uri: `at://${repo}/app.bsky.feed.post/${rootKey}`, cid: "root" };
	records.set("3zzzzzzzzzzz2", {
		$type: "app.bsky.feed.post",
		text: "Written by hand",
		createdAt,
		reply: { root, parent: root },
	});
	const original = new Map(records);
	records.delete(rootKey);
	match(await mirror(agent, { ...source, content }, "123"), /^Mirrored/);
	deepEqual(Object.fromEntries(records), Object.fromEntries(original));
	equal(batches.length, 4);
	equal(batches[2]?.writes.length, 1);
});

test("Replaces a leftover reply even when the posts before it are gone.", async () => {
	const { agent, records } = server();
	const content = ["a", "b", "c"].map((letter) => `${letter.repeat(200)}.`).join("\n\n");
	await mirror(agent, { ...source, content }, "123");
	const original = new Map(records);

	for (const key of [...records.keys()].slice(0, 2)) {
		records.delete(key);
	}

	match(await mirror(agent, { ...source, content }, "123"), /^Mirrored/);
	deepEqual(Object.fromEntries(records), Object.fromEntries(original));
});

test("Deletes old replies before uploading their media again.", async (t) => {
	const png = await sharp({ create: { width: 5, height: 6, channels: 3, background: "blue" } })
		.png()
		.toBuffer();
	t.mock.method(globalThis, "fetch", async () => new Response(png));
	const { agent, calls, records } = server();
	const content = `${"a".repeat(200)}.\n\n${"b".repeat(200)}.`;
	const message = { ...source, content, attachments: [{ ...attachment, size: png.length }] };
	await mirror(agent, message, "123");
	records.delete(records.keys().next().value!);
	calls.length = 0;
	await mirror(agent, message, "123");
	deepEqual(calls, ["getRecord", "listRecords", "applyWrites", "uploadBlob", "applyWrites"]);
});

test("Distinct message ids at the same millisecond remain distinct.", async () => {
	const { agent, records } = server();
	for (const delta of [0n, 1n, 1021n, 1024n, 4096n]) {
		await mirror(agent, { ...source, id: (BigInt(source.id) + delta).toString() }, "123");
	}
	equal(records.size, 5);
});

test("A lookup failure never silently becomes permission to write.", async () => {
	const calls: string[] = [];
	const agent = createAgent(async (path) => {
		calls.push(path);
		return Response.json({ error: "AccountTakedown" }, { status: 403 });
	});
	await rejects(mirror(agent, source, "123"));
	equal(calls.length, 1);
	match(calls[0]!, /getRecord/);
});

test("A YouTube preview and linked label survive, on the root only.", async () => {
	const { agent, records } = server();
	const url = "https://youtu.be/abc";
	const title = "A preview";
	await mirror(
		agent,
		{
			...source,
			content: `🎉 [Watch the preview](${url})\n\n${"Light ".repeat(51)}`,
			embeds: [{ url, title }],
		},
		"123",
	);
	const [first, ...rest] = records.values();
	deepEqual(first?.embed, {
		$type: "app.bsky.embed.external",
		external: { uri: url, title, description: "" },
	});
	deepEqual(first?.facets?.[0]?.features, [{ $type: "app.bsky.richtext.facet#link", uri: url }]);
	ok(rest.length > 0);
	for (const part of rest) {
		equal(part.embed, undefined);
	}
});

test("Keeps the image on the root and each hotfix heading and link with its own section.", async (t) => {
	const png = await sharp({ create: { width: 5, height: 6, channels: 3, background: "blue" } })
		.png()
		.toBuffer();
	const download = t.mock.method(globalThis, "fetch", async () => new Response(png));
	const { agent, batches, records } = server();
	const first = [
		"🛠️ Hotfix 31.1 🛠️",
		"",
		"We fixed the following issues:",
		"🔹The portal sometimes sent friends to different parts of the village.",
		"🔹Players could lose progress when starting the final quest together.",
		"🔹The friendship menu stayed open after returning home with a friend.",
	].join("\n");
	const second =
		"🔹The loading screen could freeze when entering the forest.\n\nMore info at: https://example.org/31.1";
	const third = [
		"🛠️ Hotfix 31.2 🛠️",
		"",
		"We fixed the following issues:",
		"🔷 On iOS, players who finished the final quest on another device can now see the same achievements after signing in to Game Center.",
		"",
		"More info at: https://example.org/31.2",
	].join("\n");
	const message = {
		...source,
		attachments: [{ ...attachment, size: png.length }],
		content: `${first}\n${second}\n\n${third}`,
	};
	await mirror(agent, message, "123");
	deepEqual(
		[...records.values()].map((post) => post.text),
		[first, second, third],
	);
	const [root, ...replies] = records.values();
	ok(root && AppBskyEmbedImages.isMain(root.embed));
	const key = records.keys().next().value!;
	const cid = await cidForLex(lexParse(JSON.stringify(root)));
	const ref = { uri: `at://${repo}/app.bsky.feed.post/${key}`, cid: cid.toString() };
	deepEqual(replies[0]?.reply, { root: ref, parent: ref });
	for (const [index, reply] of replies.entries()) {
		equal(reply.embed, undefined);
		const uri = `https://example.org/31.${index + 1}`;
		const links = [...new RichText(reply).segments()].filter((segment) => segment.isLink());
		equal(links.length, 1);
		equal(links[0]?.text, uri);
		equal(links[0]?.link?.uri, uri);
	}
	await mirror(agent, message, "123");
	equal(download.mock.callCount(), 1);
	equal(batches.length, 1);
});

test("Gives each video and each set of images its own post in the thread.", async (t) => {
	const png = await sharp({ create: { width: 5, height: 6, channels: 3, background: "blue" } })
		.png()
		.toBuffer();
	const blob = {
		$type: "blob",
		ref: { $link: "bafkreihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku" },
		mimeType: "video/mp4",
		size: 11,
	};
	t.mock.method(globalThis, "fetch", async (input: string) => {
		const { hostname, pathname } = new URL(input);
		if (hostname === "cdn.discordapp.com") {
			return new Response(pathname.endsWith(".mp4") ? "dummy video" : png);
		}
		if (pathname.endsWith("startUpload")) {
			return Response.json({ jobId: "job", partSizeBytes: 11 });
		}
		if (pathname.endsWith("finishUpload")) {
			return Response.json({
				completedJobId: "job",
				jobStatus: { state: "JOB_STATE_COMPLETED", blob },
			});
		}
		return Response.json({});
	});
	const { agent, records } = server();
	const video = { ...attachment, filename: "launch.mp4", url: `${attachment.url}.mp4`, size: 11 };
	const attachments = [video, attachment, { ...video, description: "A flight" }];
	await mirror(agent, { ...source, attachments }, "123");
	const [root, second, third] = records.values();
	equal(records.size, 3);
	ok(AppBskyEmbedVideo.isMain(root?.embed));
	ok(AppBskyEmbedImages.isMain(second?.embed));
	ok(AppBskyEmbedVideo.isMain(third?.embed));
	equal(third.embed.alt, "A flight");
	equal(root.text, source.content);
	equal(third.text, "");
});

test("Unavailable attachments leave the entire thread unpublished.", async (t) => {
	t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 404 }));
	const { agent, batches } = server();
	await rejects(mirror(agent, { ...source, attachments: [attachment] }, "123"), /unavailable/);
	equal(batches.length, 0);
});

test("Ignores pin notices and empty content but accepts replies and media-only messages.", () => {
	throws(
		() => planThread({ ...source, type: MessageType.ChannelPinnedMessage }, "123"),
		/ordinary/,
	);
	throws(() => planThread({ ...source, content: "<:wave:12>" }, "123"), /Nothing/);
	equal(planThread({ ...source, type: MessageType.Reply }, "123")[0]?.text, source.content);
	deepEqual(planThread({ ...source, attachments: [attachment], content: "" }, "123"), [
		{ text: "", facets: [] },
	]);
});
