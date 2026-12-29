import { nodeProfilingIntegration } from "@sentry/profiling-node";
import {
	dedupeIntegration,
	extraErrorDataIntegration,
	httpIntegration,
	init,
	nodeRuntimeMetricsIntegration,
	pinoIntegration,
} from "@sentry/react-router";

if (
	process.env.NODE_ENV === "production" &&
	process.env.SENTRY_DATA_SOURCE_NAME &&
	process.env.SENTRY_RELEASE
) {
	init({
		dataCollection: {},
		dsn: process.env.SENTRY_DATA_SOURCE_NAME,
		integrations: [
			httpIntegration({
				ignoreIncomingRequests: (urlPath) => urlPath === "/health",
				ignoreRequestBody: (urlPath) => urlPath === "/push-notifications",
			}),
			pinoIntegration({ error: { levels: ["error", "fatal"] } }),
			nodeRuntimeMetricsIntegration(),
			extraErrorDataIntegration(),
			nodeProfilingIntegration(),
			dedupeIntegration(),
		],
		maxBreadcrumbs: 25,
		profileLifecycle: "trace",
		profileSessionSampleRate: 1,
		release: process.env.SENTRY_RELEASE,
		traceLifecycle: "stream",
		tracesSampleRate: 1,
	});
}
