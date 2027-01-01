import { bindings, defineConfig } from "cf/config";

export default defineConfig({
	worker: {
		name: "thatskylink",
		entrypoint: "./source/index.ts",
		compatibilityDate: "2026-08-15",
		domains: ["thatsky.link"],
		workersDev: false,
		observability: { enabled: true },
		env: {
			SENTRY_DATA_SOURCE_NAME: bindings.secret(),
			CF_VERSION_METADATA: bindings.versionMetadata(),
		},
	},
});
