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
		// Before Hono, which would answer /service-worker.js itself in development.
		{
			name: "service-worker",
			buildStart() {
				if (this.environment.name === "client" && this.environment.mode === "build") {
					this.emitFile({
						type: "chunk",
						id: "app/service-worker.ts",
						fileName: "service-worker.js",
					});
				}
			},
			configureServer({ middlewares }) {
				middlewares.use((request, _, next) => {
					if (request.url === "/service-worker.js") {
						request.url = "/app/service-worker.ts";
					}

					next();
				});
			},
		},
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
