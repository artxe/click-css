import { create_claude_cli } from "./claude-cli.js"
/** @import { Runner } from "./types.d.ts" */
/**
 * @param {string} name
 * @param {{ dir: string, effort?: string, model?: string, transcript?: boolean }} options
 * @returns {Runner}
 */
export function create_runner(name, options) {
	if (name === "claude-cli") {
		return create_claude_cli(options)
	}
	throw new Error(`unknown runner: ${name}`)
}