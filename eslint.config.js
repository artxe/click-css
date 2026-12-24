import parser from "@typescript-eslint/parser"
import lube from "eslint-plugin-lube"
/** @type {import("eslint").Linter.Config[]} */
export default [
	{
		ignores: [
			".claude/settings*.json",
			".claude/scripts/**",
			".tmp/**",
			"docs/min.js",
			"extension/out/**"
		]
	},
	{
		files: [ "**/*.js", "**/*.json", "**/*.ts" ],
		languageOptions: { ecmaVersion: "latest", parser, sourceType: "module" },
		plugins: lube.configs.strict.plugins,
		rules: { ...lube.configs.strict.rules }
	},
	{ files: [ "src/click-css.js" ], rules: { "prefer-const": "off" } }
]