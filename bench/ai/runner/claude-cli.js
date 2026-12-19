import { spawn } from "node:child_process"
import { randomUUID } from "node:crypto"
import { mkdirSync, writeFileSync } from "node:fs"
import { join, resolve } from "node:path"
/** @import { ClaudeJson, Conversation, ModelUsage, Reply, Runner } from "./types.d.ts" */
export const calibration_system = "You are a terse assistant. Answer only what is asked."
export const calibration_user = "Reply OK."
export const calibration_user_tokens = 16
/**
 * @param {{
 *   dir: string
 *   effort?: string
 *   exec?: typeof run_claude
 *   model?: string
 *   name?: string
 *   transcript?: boolean
 * }} options
 * @returns {Runner}
 */
export function create_claude_cli(
	{
		dir,
		effort = "high",
		exec = run_claude,
		model = "claude-opus-5-5",
		name = "claude-cli",
		transcript = false
	}
) {
	let root = resolve(dir)
	let cwd = join(root, "cwd")
	let sys = join(root, "sys")
	mkdirSync(cwd, { recursive: true })
	mkdirSync(sys, { recursive: true })
	/** @type {Runner} */
	let runner = {
		async calibrate() {
			runner.overhead = 0
			let reply = await runner.start(calibration_system).send(calibration_user)
			runner.overhead = reply.usage.input - calibration_user_tokens
		},
		effort,
		model,
		name,
		overhead: 0,
		start(system) {
			let id = randomUUID()
			let file = join(sys, `${id}.txt`)
			writeFileSync(file, system)
			let turns = 0
			let history = ""
			/** @type {ModelUsage} */
			let previous = {}
			return /** @type {Conversation} */({ send })/**/
			/**
			 * @param {string} user
			 * @returns {Promise<Reply>}
			 */
			async function send(user) {
				let session = transcript
					? []
					: turns
						? [ "--resume", id ]
						: [ "--session-id", id ]
				let prompt = transcript && history
					? `${history}\n\n${user}`
					: user
				let args = [
					"-p",
					"--output-format",
					"json",
					"--model",
					model,
					"--effort",
					effort,
					"--system-prompt-file",
					file,
					"--tools",
					"",
					"--safe-mode",
					"--strict-mcp-config",
					"--disable-slash-commands",
					"--setting-sources",
					"",
					"--max-budget-usd",
					"1",
					...transcript ? [ "--no-session-persistence" ] : session
				]
				let started = Date.now()
				let { code, stderr, stdout } = await exec(
					args,
					prompt,
					cwd,
					{ CLAUDE_CODE_MAX_OUTPUT_TOKENS: "16000" }
				)
				/** @type {ClaudeJson} */
				let json
				try {
					json = JSON.parse(stdout)
				} catch {
					throw Object.assign(
						new Error(
							`claude exited ${code}: ${stderr || stdout}`.slice(0, 500)
						),
						{
							rate_limited: /usage limit|rate.?limit|overloaded|\b429\b/i.test(stderr + stdout)
						}
					)
				}
				let reply = parse_reply(
					json,
					model,
					runner.overhead,
					Date.now() - started,
					turns && !transcript ? previous : {}
				)
				previous = json.modelUsage ?? {}
				if (transcript) {
					history = `${history ? `${history}\n\n` : ""}<previous_user_message>\n${user}\n</previous_user_message>\n<previous_answer>\n${reply.text}\n</previous_answer>`
				}
				turns++
				return reply
			}
		}
	}
	return runner
}
/**
 * @param {ClaudeJson} json
 * @param {string} model
 * @param {number} overhead
 * @param {number} ms
 * @param {ModelUsage} [previous]
 * @returns {Reply}
 */
export function parse_reply(json, model, overhead, ms, previous = {}) {
	let current = json.modelUsage ?? {}
	if (json.is_error) {
		let message = String(json.result ?? json.subtype ?? "claude error")
		throw Object.assign(
			new Error(message),
			{
				rate_limited: json.api_error_status === 429
					|| /usage limit|rate.?limit|overloaded|\b429\b|limit reached/i.test(message)
			}
		)
	}
	if (!current[model]) {
		throw new Error(`no usage for ${model} in the reply`)
	}
	/** @type {Record<string, { input: number, output: number }>} */
	let other_models = {}
	for (let other of Object.keys(current)) {
		if (other !== model) {
			other_models[other] = {
				input: input_of(other),
				output: delta(other, "outputTokens")
			}
		}
	}
	return {
		ms,
		raw: json,
		text: String(json.result ?? ""),
		usage: {
			cache_read: delta(model, "cacheReadInputTokens"),
			cache_write: delta(model, "cacheCreationInputTokens"),
			cost_reported: delta(model, "costUSD"),
			input: input_of(model) - overhead,
			other_models,
			output: delta(model, "outputTokens"),
			thinking: delta(model, "thinkingTokens")
		}
	}
	/**
	 * @param {string} key
	 * @param {string} field
	 * @returns {number}
	 */
	function delta(key, field) {
		return (current[key]?.[field] ?? 0) - (previous[key]?.[field] ?? 0)
	}
	/**
	 * @param {string} key
	 * @returns {number}
	 */
	function input_of(key) {
		return delta(key, "inputTokens")
			+ delta(key, "cacheCreationInputTokens")
			+ delta(key, "cacheReadInputTokens")
	}
}
/**
 * @param {string[]} args
 * @param {string} input
 * @param {string} cwd
 * @param {Record<string, string>} env
 * @returns {Promise<{ code: number | null, stderr: string, stdout: string }>}
 */
export function run_claude(args, input, cwd, env) {
	return new Promise(
		(done, fail) => {
			let line = [ "claude", ...args.map(arg => `"${arg}"`) ].join(" ")
			let child = spawn(
				line,
				{
					cwd,
					env: { ...process.env, ...env },
					shell: true,
					windowsHide: true
				}
			)
			let stdout = ""
			let stderr = ""
			child.stdout.setEncoding("utf8").on("data", chunk => stdout += chunk)
			child.stderr.setEncoding("utf8").on("data", chunk => stderr += chunk)
			child.on("error", fail)
			child.on("close", code => done({ code, stderr, stdout }))
			child.stdin.end(input)
		}
	)
}