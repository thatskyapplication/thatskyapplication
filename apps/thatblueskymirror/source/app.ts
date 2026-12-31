import { Buffer } from "node:buffer";
import {
	type APIInteraction,
	ApplicationCommandType,
	InteractionResponseType,
	InteractionType,
	MessageFlags,
} from "discord-api-types/v10";
import { command } from "./command.js";
import { type Message, planThread } from "./mirror.js";

const MAXIMUM_BODY_BYTES = 1_048_576 as const;
const MAXIMUM_SIGNATURE_AGE_SECONDS = 300 as const;
const JOB_DELAY_SECONDS = 1 as const;
const JOB_RETRY_DELAY_SECONDS = 10 as const;
// Discord accepts a reply for 15 minutes.
const JOB_RETRY_WINDOW_MILLISECONDS = 450_000 as const;
export const JOB_MAXIMUM_RETRIES = 2 as const;

export interface Job {
	applicationId: string;
	token: string;
	guildId: string;
	message: Message;
}

interface JobBindings {
	DISCORD_PUBLIC_KEY: string;
	DISCORD_CHANNEL_ID: string;
	JOBS: Pick<Queue<Job>, "send">;
}

type JobMessage = Pick<
	MessageBatch<Job>["messages"][number],
	"body" | "attempts" | "timestamp" | "retry"
>;

interface JobBatch {
	messages: readonly JobMessage[];
}

interface Options<Bindings> {
	publish: (message: Message, guildId: string, env: Bindings) => Promise<string>;
	editReply: (applicationId: string, token: string, content: string) => Promise<void>;
	reportError: (action: string, error: unknown) => void;
}

async function readBody(request: Request) {
	if (Number(request.headers.get("content-length")) > MAXIMUM_BODY_BYTES) {
		return null;
	}

	const chunks: Uint8Array[] = [];
	let size = 0;

	if (request.body) {
		const stream: AsyncIterable<Uint8Array> = request.body;

		for await (const chunk of stream) {
			size += chunk.length;

			if (size > MAXIMUM_BODY_BYTES) {
				return null;
			}

			chunks.push(chunk);
		}
	}

	return Buffer.concat(chunks);
}

async function verify(headers: Headers, publicKey: string, body: Buffer) {
	const timestamp = headers.get("X-Signature-Timestamp");
	const signature = headers.get("X-Signature-Ed25519");

	if (
		!timestamp ||
		!/^\d+$/.test(timestamp) ||
		Math.abs(Date.now() / 1_000 - Number(timestamp)) > MAXIMUM_SIGNATURE_AGE_SECONDS ||
		!signature ||
		!/^[a-f0-9]{128}$/i.test(signature) ||
		!/^[a-f0-9]{64}$/i.test(publicKey)
	) {
		return false;
	}

	const key = await crypto.subtle.importKey(
		"raw",
		Buffer.from(publicKey, "hex"),
		"Ed25519",
		false,
		["verify"],
	);

	return crypto.subtle.verify(
		"Ed25519",
		key,
		Buffer.from(signature, "hex"),
		Buffer.concat([Buffer.from(timestamp), body]),
	);
}

function reply(content: string) {
	return Response.json({
		type: InteractionResponseType.ChannelMessageWithSource,
		data: { content, flags: MessageFlags.Ephemeral },
	});
}

export function createApp<Bindings extends JobBindings>({
	publish,
	editReply,
	reportError,
}: Options<Bindings>) {
	async function runJob(message: JobMessage, env: Bindings) {
		const { body } = message;
		let content: string;

		try {
			content = await publish(body.message, body.guildId, env);
		} catch (error) {
			reportError("publish", error);

			if (
				message.attempts <= JOB_MAXIMUM_RETRIES &&
				Date.now() - message.timestamp.getTime() < JOB_RETRY_WINDOW_MILLISECONDS
			) {
				message.retry({ delaySeconds: JOB_RETRY_DELAY_SECONDS });
				return;
			}

			content = `Could not mirror this announcement: ${(error as Error).message}`;
		}

		try {
			await editReply(body.applicationId, body.token, content);
		} catch (error) {
			reportError("editReply", error);
			message.retry({ delaySeconds: JOB_RETRY_DELAY_SECONDS });
		}
	}

	return {
		async fetch(request: Request, env: Bindings) {
			if (request.method !== "POST") {
				return new Response(null, { status: 404 });
			}

			const body = await readBody(request);

			if (!body) {
				return new Response(null, { status: 413 });
			}

			if (!(await verify(request.headers, env.DISCORD_PUBLIC_KEY, body))) {
				return new Response(null, { status: 401 });
			}

			let interaction: APIInteraction;

			try {
				interaction = JSON.parse(body.toString("utf8")) as APIInteraction;
			} catch {
				return new Response(null, { status: 400 });
			}

			if (interaction?.type === InteractionType.Ping) {
				return Response.json({ type: InteractionResponseType.Pong });
			}

			if (
				interaction?.type !== InteractionType.ApplicationCommand ||
				interaction.data?.type !== ApplicationCommandType.Message ||
				interaction.data.name !== command.name
			) {
				return new Response(null, { status: 400 });
			}

			const { data, guild_id: guildId } = interaction;
			const { DISCORD_CHANNEL_ID: channelId } = env;

			if (!guildId || interaction.channel?.id !== channelId) {
				return reply(
					"Only announcements from the official Sky server's news channel can be mirrored.",
				);
			}

			const target = data.resolved?.messages?.[data.target_id];

			if (
				!target ||
				target.id !== data.target_id ||
				target.channel_id !== channelId ||
				Boolean((target.flags ?? 0) & MessageFlags.Ephemeral)
			) {
				return reply("The selected message is unavailable.");
			}

			const message: Message = {
				id: target.id,
				type: target.type,
				content: target.content,
				timestamp: target.timestamp,
				mentions: target.mentions.map(({ id, username }) => ({ id, username })),
				attachments: target.attachments,
				embeds: target.embeds,
			};

			try {
				planThread(message, guildId);
			} catch (error) {
				reportError("planThread", error);
				return reply((error as Error).message);
			}

			await env.JOBS.send(
				{
					applicationId: interaction.application_id,
					token: interaction.token,
					guildId,
					message,
				},
				{ delaySeconds: JOB_DELAY_SECONDS },
			);

			return Response.json({
				type: InteractionResponseType.DeferredChannelMessageWithSource,
				data: { flags: MessageFlags.Ephemeral },
			});
		},

		async queue({ messages }: JobBatch, env: Bindings) {
			for (const message of messages) {
				await runJob(message, env);
			}
		},
	};
}
