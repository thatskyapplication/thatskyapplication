import {
	dedupeIntegration,
	extraErrorDataIntegration,
	init,
	nodeRuntimeMetricsIntegration,
	pinoIntegration,
	serveTunnelIntegration,
} from "@sentry/node";
import { eventLoopBlockIntegration } from "@sentry/node-native";
import { nodeProfilingIntegration } from "@sentry/profiling-node";
import { PRODUCTION, SENTRY_DATA_SOURCE_NAME, SENTRY_RELEASE } from "./config.js";

if (PRODUCTION && SENTRY_DATA_SOURCE_NAME && SENTRY_RELEASE) {
	init({
		dataCollection: {},
		dsn: SENTRY_DATA_SOURCE_NAME,
		integrations: [
			pinoIntegration({ error: { levels: ["error", "fatal"] } }),
			nodeRuntimeMetricsIntegration(),
			extraErrorDataIntegration(),
			eventLoopBlockIntegration(),
			nodeProfilingIntegration(),
			dedupeIntegration(),
			serveTunnelIntegration(),
		],
		maxBreadcrumbs: 10,
		profileLifecycle: "trace",
		profileSessionSampleRate: 1,
		release: SENTRY_RELEASE,
		traceLifecycle: "stream",
		tracesSampleRate: 1,
	});
}
