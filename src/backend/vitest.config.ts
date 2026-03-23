//import tsconfigPaths from "vite-tsconfig-paths";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

//const isTest = process.env.VITEST === "true" || process.env.NODE_ENV === "test";

export default defineConfig({
	plugins: [],
	resolve: {
		alias: {
			"@": path.resolve(__dirname, "./src"),
		},
	},
	test: {
		globals: true,
		environment: "node",
		setupFiles: [],
		coverage: {
			provider: "v8",
			reporter: ["text", "json", "html"],
		},
	},
});
