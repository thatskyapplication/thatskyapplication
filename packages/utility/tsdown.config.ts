import { defineConfig } from "tsdown";

export default defineConfig({
	entry: ["source/index.ts", "source/icon-paths.ts"],
	platform: "node",
	fixedExtension: false,
	format: "esm",
	target: "esnext",
	deps: {
		neverBundle: true,
	},
	dts: true,
	minify: true,
	outDir: "distribution",
});
