import { deepEqual, equal } from "node:assert/strict";
import { generateKeyPairSync, sign } from "node:crypto";
import { test } from "node:test";
import {
	ApplicationCommandType,
	ApplicationIntegrationType,
	InteractionContextType,
	InteractionResponseType,
	InteractionType,
	MessageFlags,
	MessageType,
} from "discord-api-types/v10";
import { createApp, type Job, JOB_MAXIMUM_RETRIES } from "../source/app.js";
import { command } from "../source/command.js";

const channelId = "200";
const guildId = "300";
const message = {
	id: "400",
	type: MessageType.Default,
	content: "Selected announcement ✨",
	timestamp: "2026-01-01T00:00:00.000000+00:00",
	mentions: [{ id: "700", username: "someone" }],
	attachments: [],
	embeds: [],
};
const target = {
	...message,
	channel_id: channelId,
	mentions: [{ ...message.mentions[0], global_name: "Someone", avatar: null }],
	author: { id: "800" },
};
const data = {
	type: ApplicationCommandType.Message,
	name: command.name,
	target_id: target.id,
	resolved: { messages: { [target.id]: target } },
};
const interaction = {
	id: "500",
	token: "token",
	application_id: "600",
	type: InteractionType.ApplicationCommand,
	guild_id: guildId,
	channel: { id: channelId },
	data,
};
const result = "Mirrored to Bluesky. <https://bsky.app/profile/example.com/post/123>";
const keys = generateKeyPairSync("ed25519");
const publicKey = Buffer.from(keys.publicKey.export({ format: "jwk" }).x!, "base64url").toString(
	"hex",
);

function signed(body: string, timestamp = String(Math.floor(Date.now() / 1000))) {
	const signature = sign(null, Buffer.from(timestamp + body), keys.privateKey);
	return {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			"X-Signature-Ed25519": signature.toString("hex"),
			"X-Signature-Timestamp": timestamp,
		},
		body,
	};
}

function fixture(overrides: Partial<Parameters<typeof createApp>[0]> = {}) {
	const calls: unknown[] = [];
	const jobs: Job[] = [];
	const retries: unknown[] = [];

	const env = {
		DISCORD_PUBLIC_KEY: publicKey,
		DISCORD_CHANNEL_ID: channelId,
		JOBS: {
			async send(job: Job) {
				jobs.push(job);
				return { metadata: { metrics: { backlogCount: 1, backlogBytes: 1 } } };
			},
		},
	};

	const app = createApp({
		async publish(selected, guild, bindings) {
			calls.push({ message: selected, guild });
			return overrides.publish?.(selected, guild, bindings) ?? result;
		},
		async editReply(applicationId, token, content) {
			calls.push({ applicationId, token, content });
			await overrides.editReply?.(applicationId, token, content);
		},
		reportError(action, error) {
			calls.push({ action, error });
		},
	});

	async function request(init: RequestInit, status: number) {
		const response = await app.fetch(new Request("https://example.com", init), env);
		equal(response.status, status);
		return response;
	}

	async function run(payload: object = interaction): Promise<unknown> {
		const response = await request(signed(JSON.stringify(payload, null, 2)), 200);
		return response.json();
	}

	async function consume(attempts = 1, age = 0) {
		const messages = jobs.map((body) => ({
			body,
			attempts,
			timestamp: new Date(Date.now() - age),
			retry(options: unknown) {
				retries.push(options);
			},
		}));

		await app.queue({ messages }, env);
	}

	return { calls, consume, jobs, request, retries, run };
}

const defer = {
	type: InteractionResponseType.DeferredChannelMessageWithSource,
	data: { flags: MessageFlags.Ephemeral },
};
const reply = (content: string) => ({
	type: InteractionResponseType.ChannelMessageWithSource,
	data: { flags: MessageFlags.Ephemeral, content },
});
const edit = (content: string) => ({
	applicationId: interaction.application_id,
	token: interaction.token,
	content,
});
const publish = { message, guild: guildId };
const retry = { delaySeconds: 10 };

test("Registers only a user-installed message action for use in guilds.", () => {
	deepEqual(command, {
		name: "Mirror",
		type: ApplicationCommandType.Message,
		integration_types: [ApplicationIntegrationType.UserInstall],
		contexts: [InteractionContextType.Guild],
	});
});

test("Answers a signed Discord ping and ignores other request methods.", async () => {
	const { jobs, request, run } = fixture();
	const ping = { type: InteractionType.Ping };
	deepEqual(await run(ping), { type: InteractionResponseType.Pong });
	await request({ method: "GET" }, 404);
	deepEqual(jobs, []);
});

test("The production bundle handles a signed ping without contacting Bluesky or Discord.", async (t) => {
	const entry = new URL(
		"../.cloudflare/output/v1/workers/default/bundle/index.js",
		import.meta.url,
	);
	const send = t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 500 }));
	const { default: worker } = (await import(entry.href)) as {
		default: {
			fetch: (
				request: Request,
				env: Env,
				ctx: Pick<ExecutionContext, "waitUntil">,
			) => Promise<Response>;
		};
	};
	const request = new Request("https://example.com", signed('{"type":1}'));
	const work: Promise<unknown>[] = [];
	const response = await worker.fetch(
		request,
		{
			DISCORD_PUBLIC_KEY: publicKey,
			SENTRY_DATA_SOURCE_NAME: "",
			CF_VERSION_METADATA: { id: "test" },
		} as Env,
		{
			waitUntil(task) {
				work.push(task);
			},
		},
	);
	await Promise.all(work);
	equal(response.status, 200);
	deepEqual(await response.json(), { type: InteractionResponseType.Pong });
	equal(send.mock.callCount(), 0);
});

test("Rejects missing or invalid signatures, altered bytes, and timestamps outside the allowed window.", async () => {
	const { jobs, request } = fixture();
	const body = JSON.stringify(interaction);
	const valid = signed(body);
	const now = Math.floor(Date.now() / 1000);
	await request({ method: "POST", body }, 401);
	await request(
		{ ...valid, headers: { "X-Signature-Ed25519": valid.headers["X-Signature-Ed25519"] } },
		401,
	);
	await request({ ...valid, headers: { ...valid.headers, "X-Signature-Ed25519": "zz" } }, 401);
	await request({ ...valid, body: `${body} ` }, 401);
	await request(signed(body, "invalid"), 401);
	await request(signed(body, String(now - 301)), 401);
	await request(signed(body, String(now + 600)), 401);
	deepEqual(jobs, []);
});

test("Rejects malformed JSON, oversized requests and unrelated commands without publishing.", async () => {
	const { jobs, request } = fixture();
	await request(signed("{"), 400);
	await request(signed(JSON.stringify({ ...interaction, extra: "🌱".repeat(256 * 1024) })), 413);
	for (const payload of [
		null,
		{ type: InteractionType.ApplicationCommand },
		{ type: InteractionType.MessageComponent },
		{ ...interaction, data: { ...data, type: ApplicationCommandType.ChatInput } },
		{ ...interaction, data: { ...data, name: "Another command" } },
	]) {
		await request(signed(JSON.stringify(payload)), 400);
	}
	deepEqual(jobs, []);
});

test("Queues only the selected message's needed fields, then publishes and edits the private reply.", async () => {
	const { calls, consume, jobs, retries, run } = fixture();
	const messages = { "123": { ...target, id: "123" }, [target.id]: target };
	deepEqual(await run({ ...interaction, data: { ...data, resolved: { messages } } }), defer);
	deepEqual(calls, []);

	deepEqual(jobs, [
		{
			applicationId: interaction.application_id,
			token: interaction.token,
			guildId,
			message,
		},
	]);

	await consume();
	deepEqual(calls, [publish, edit(result)]);
	deepEqual(retries, []);
});

test("Lets anyone mirror, but only from the source channel.", async () => {
	const { jobs, run } = fixture();
	for (const override of [
		{ guild_id: undefined },
		{ channel: undefined },
		{ channel: { id: "other" } },
	]) {
		deepEqual(
			await run({ ...interaction, ...override }),
			reply("Only announcements from the official Sky server's news channel can be mirrored."),
		);
	}
	deepEqual(jobs, []);
});

test("Rejects missing or ephemeral targets and messages from another channel or id.", async () => {
	const { jobs, run } = fixture();
	for (const resolved of [
		undefined,
		{},
		{ messages: {} },
		{ messages: { [target.id]: { ...target, id: "other" } } },
		{ messages: { [target.id]: { ...target, channel_id: "other" } } },
		{ messages: { [target.id]: { ...target, flags: MessageFlags.Ephemeral } } },
	]) {
		deepEqual(
			await run({ ...interaction, data: { ...data, resolved } }),
			reply("The selected message is unavailable."),
		);
	}
	deepEqual(jobs, []);
});

test("Refuses a message that can't be posted instead of queueing it.", async () => {
	const { calls, jobs, run } = fixture();
	const content = "Unknown channels: <#42> (42). Add them to channels.ts.";
	const messages = { [target.id]: { ...target, content: "See <#42>." } };
	deepEqual(
		await run({ ...interaction, data: { ...data, resolved: { messages } } }),
		reply(content),
	);
	deepEqual(calls, [{ action: "planThread", error: new Error(content) }]);
	deepEqual(jobs, []);
});

test("A failed reply edit retries the job.", async () => {
	const error = new Error("Discord unavailable");
	const { calls, consume, retries, run } = fixture({
		async editReply() {
			throw error;
		},
	});

	await run();
	await consume();
	deepEqual(calls, [publish, edit(result), { action: "editReply", error }]);
	deepEqual(retries, [retry]);
});

test("Retries a failed job, then shows the reason on the last attempt.", async () => {
	const error = new Error("Bluesky accepts videos up to 300 MB.");
	const { calls, consume, retries, run } = fixture({
		async publish() {
			throw error;
		},
	});

	await run();
	await consume(JOB_MAXIMUM_RETRIES);
	deepEqual(calls, [publish, { action: "publish", error }]);
	deepEqual(retries, [retry]);

	calls.length = 0;
	await consume(JOB_MAXIMUM_RETRIES + 1);
	deepEqual(calls, [
		publish,
		{ action: "publish", error },
		edit(`Could not mirror this announcement: ${error.message}`),
	]);
	deepEqual(retries, [retry]);
});

test("Shows the reason instead of retrying when Discord would stop accepting the reply.", async () => {
	const { calls, consume, retries, run } = fixture({
		async publish() {
			throw new Error("Bluesky is still processing the video.");
		},
	});

	await run();
	await consume(1, 440_000);
	deepEqual(retries, [retry]);
	await consume(1, 450_000);
	deepEqual(retries, [retry]);
	deepEqual(
		calls.at(-1),
		edit("Could not mirror this announcement: Bluesky is still processing the video."),
	);
});
