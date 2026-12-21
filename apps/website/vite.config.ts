import { reactRouter } from "@react-router/dev/vite";
import { sentryReactRouter } from "@sentry/react-router/vite";
import tailwindcss from "@tailwindcss/vite";
import { reactRouterHonoServer } from "react-router-hono-server/dev";
import { defineConfig } from "vite";
import babel from "vite-plugin-babel";

export default defineConfig((config) => ({
	build: {
		sourcemap: true,
	},
	resolve: {
		tsconfigPaths: true,
	},
	ssr: {
		external: ["@thatskyapplication/friendship-tree-generator"],
	},
	plugins: [
		babel({
			babelConfig: {
				plugins: [["babel-plugin-react-compiler", { panicThreshold: "all_errors" }]],
				presets: ["@babel/preset-typescript"],
				sourceMaps: true,
			},
			include: /app\/.*\.tsx?$/,
		}),
		reactRouterHonoServer(),
		tailwindcss(),
		reactRouter(),
		{
			name: "tsparticles-in-one-chunk",
			apply: "build",
			configEnvironment(name) {
				if (name !== "client") {
					return null;
				}

				return {
					build: {
						rolldownOptions: {
							output: {
								codeSplitting: {
									groups: [{ name: "tsparticles", test: /node_modules[\\/]@tsparticles[\\/]/ }],
								},
							},
						},
					},
				};
			},
		},
		sentryReactRouter(
			{
				org: "thatskyapplication",
				project: "website",
				sourcemaps: {
					filesToDeleteAfterUpload: "**/*.map",
				},
				release: {
					create: true,
					name: process.env.SENTRY_RELEASE ?? "Unknown",
				},
			},
			config,
		),
	],
}));
