import { bindings, defineConfig, triggers } from "cf/config";
import type { Job } from "./source/app.js";

const QUEUE_NAME = "thatblueskymirror" as const;

export default defineConfig({
	worker: {
		name: "thatblueskymirror",
		entrypoint: "./source/index.ts",
		compatibilityDate: "2026-12-31",
		domains: ["bluesky-mirror.thatskyapplication.com"],
		workersDev: false,
		previewUrls: false,
		observability: { logs: { enabled: true } },
		env: {
			DISCORD_CHANNEL_ID: bindings.text("575768778789617674"),
			DISCORD_PUBLIC_KEY: bindings.text(
				"b01471db864d62ce4613c292204b8bfb046ebe00212b799c96a74022874fb3b9",
			),
			BLUESKY_IDENTIFIER: bindings.text("mirror.thatskyapplication.com"),
			BLUESKY_APP_PASSWORD: bindings.secret(),
			SENTRY_DATA_SOURCE_NAME: bindings.secret(),
			CF_VERSION_METADATA: bindings.versionMetadata(),
			IMAGES: bindings.images(),
			JOBS: bindings.queue<Job>({ name: QUEUE_NAME }),
		},
		triggers: [
			triggers.queue({
				name: QUEUE_NAME,
				maxBatchSize: 1,
				maxBatchTimeout: 0,
				maxConcurrency: 1,
				maxRetries: 2,
			}),
		],
	},
});
