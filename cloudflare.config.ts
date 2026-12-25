import { bindings, defineConfig } from "cf/config";

export default defineConfig({
	worker: {
		name: "itsfree-dev",
		domains: ["itsfree.dev"],
		compatibilityDate: "2026-07-19",
		compatibilityFlags: ["nodejs_compat"],
		entrypoint: "./src/worker.ts",
		workersDev: false,
		previewUrls: false,
		assets: {
			htmlHandling: "drop-trailing-slash",
			notFoundHandling: "404-page",
			runWorkerFirst: [
				"/",
				"/es/*",
				"/language/*",
			],
		},
		env: {
			ASSETS: bindings.assets(),
		},
	},
});
