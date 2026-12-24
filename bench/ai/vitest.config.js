import { fileURLToPath } from "node:url"
import { defineConfig } from "vitest/config"
export default defineConfig(
	{
		test: {
			include: [ "test/*.test.js" ],
			root: fileURLToPath(new URL(".", import.meta.url)),
			testTimeout: 30000
		}
	}
)