import { deepEqual, equal, rejects } from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { URL } from "node:url";
import { JOB_MAXIMUM_RETRIES } from "../source/app.js";
import { editReply } from "../source/discord.js";

test("The cf build keeps credentials out of the Worker configuration and the bot token local.", async () => {
	const path = new URL(
		"../.cloudflare/output/v1/workers/default/worker.config.json",
		import.meta.url,
	);
	const { env, triggers } = JSON.parse(await readFile(path, "utf8")) as {
		env: Record<string, { type: string; name?: string }>;
		triggers: { type: string; name: string; maxRetries: number }[];
	};
	for (const key of ["BLUESKY_APP_PASSWORD", "SENTRY_DATA_SOURCE_NAME"]) {
		deepEqual(env[key], { type: "secret" });
	}
	equal(env.DISCORD_TOKEN, undefined);
	equal(env.DISCORD_CHANNEL_ID?.type, "text");
	equal(env.DISCORD_PUBLIC_KEY?.type, "text");
	equal(env.BLUESKY_IDENTIFIER?.type, "text");
	deepEqual(env.IMAGES, { type: "images" });
	const queue = triggers.find(({ type }) => type === "queue");
	deepEqual(env.JOBS, { type: "queue", name: queue?.name });
	equal(queue?.maxRetries, JOB_MAXIMUM_RETRIES);
	deepEqual(env.CF_VERSION_METADATA, { type: "version-metadata" });
});

test("Edits the original ephemeral reply using only the Discord interaction token.", async (t) => {
	const content = "Mirrored to Bluesky.";
	const request = t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
		equal(
			decodeURIComponent(url),
			"https://discord.com/api/v10/webhooks/42/test-token/messages/@original",
		);
		equal(init.method, "PATCH");
		equal(init.signal?.aborted, false);
		const headers = new Headers(init.headers);
		equal(headers.get("content-type"), "application/json");
		equal(headers.has("authorization"), false);
		deepEqual(await new Response(init.body).json(), { content, allowed_mentions: {} });
		return Response.json({});
	});
	await editReply("42", "test-token", content);
	equal(request.mock.callCount(), 1);
});

test("Includes Discord's reason when the reply fails.", async (t) => {
	t.mock.method(globalThis, "fetch", async () =>
		Response.json({ message: "Unknown Webhook" }, { status: 404 }),
	);
	await rejects(editReply("42", "test-token", "Hello"), {
		message: 'Discord reply failed (HTTP 404): {"message":"Unknown Webhook"}',
	});
});
