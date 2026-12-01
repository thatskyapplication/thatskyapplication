import type { Config } from "@react-router/dev/config";
import { sentryOnBuildEnd } from "@sentry/react-router/vite";

export default {
	ssr: true,
	allowedActionOrigins: ["thatskyapplication.com"],
	buildEnd: sentryOnBuildEnd,
} satisfies Config;
