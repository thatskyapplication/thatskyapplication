import { AtpAgent } from "@atproto/api";
import { captureException, withSentry } from "@sentry/cloudflare";
import { createApp, type Job } from "./app.js";
import { editReply } from "./discord.js";
import { mirror } from "./mirror.js";

const BLUESKY_TIMEOUT_MILLISECONDS = 60_000 as const;

let agent: AtpAgent | undefined;

const app = createApp<Env>({
	editReply,
	async publish(message, guildId, env) {
		if (!agent?.session) {
			const nextAgent = new AtpAgent({
				service: "https://bsky.social",
				fetch: (input, init) =>
					fetch(input, { ...init, signal: AbortSignal.timeout(BLUESKY_TIMEOUT_MILLISECONDS) }),
			});

			await nextAgent.login({
				identifier: env.BLUESKY_IDENTIFIER,
				password: env.BLUESKY_APP_PASSWORD,
			});

			agent = nextAgent;
		}

		return mirror(agent, message, guildId, env.IMAGES);
	},
	reportError(action, error) {
		captureException(error, { tags: { action } });
	},
});

export default withSentry(
	(env: Env) => ({
		dataCollection: {},
		dsn: env.SENTRY_DATA_SOURCE_NAME,
	}),
	app satisfies ExportedHandler<Env, Job>,
);
