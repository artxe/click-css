import { api_cost, cli_cost } from "../price.js"
import { create_claude_cli, parse_reply } from "../runner/claude-cli.js"
import { mkdtempSync, readFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { expect, test } from "vitest"
let first = JSON.parse(
	readFileSync(
		new URL("./fixtures/claude-reply-1.json", import.meta.url),
		"utf8"
	)
)
let second = JSON.parse(
	readFileSync(
		new URL("./fixtures/claude-reply-2.json", import.meta.url),
		"utf8"
	)
)
test(
	"a reply's usage is the opus request minus overhead, other models apart",
	() => {
		let reply = parse_reply(first, "claude-opus-5-5", 593, 5)
		expect(reply.text).toContain("<h1>Hi</h1>")
		expect(reply.usage).toMatchObject(
			{
				cache_read: 0,
				cache_write: 664,
				cost_reported: 0.01204,
				input: 73,
				output: 336,
				thinking: 0
			}
		)
		expect(reply.usage.other_models).toEqual(
			{ "claude-haiku-5-5": { input: 1216, output: 20 } }
		)
	}
)
test(
	"a resumed reply reports only its own request",
	() => {
		let reply = parse_reply(second, "claude-opus-5-5", 593, 5, first.modelUsage)
		expect(reply.usage.input).toBe(478)
		expect(reply.usage.output).toBe(333)
		expect(reply.usage.cache_read).toBe(663)
		expect(reply.usage.cost_reported).toBeCloseTo(0.0100486, 6)
		expect(reply.usage.other_models["claude-haiku-5-5"]).toEqual({ input: 0, output: 0 })
	}
)
test(
	"a usage-limit error is marked rate limited",
	() => {
		let error = {
			is_error: true,
			result: "Claude AI usage limit reached"
		}
		expect(() => parse_reply(error, "claude-opus-5-5", 0, 1)).toThrow(expect.objectContaining({ rate_limited: true }))
		let other = { is_error: true, result: "boom" }
		expect(() => parse_reply(other, "claude-opus-5-5", 0, 1)).toThrow(expect.objectContaining({ rate_limited: false }))
	}
)
test(
	"prices reproduce the cost the cli reported",
	() => {
		let usage = { cache_read: 0, cache_write: 606, input: 2, output: 5 }
		expect(cli_cost("claude-opus-5-5", usage)).toBeCloseTo(0.004956, 6)
		expect(
			api_cost("claude-opus-5-5", { input: 1e6, output: 1e6 })
		).toBe(24)
		expect(() => api_cost("other", usage)).toThrow()
	}
)
test(
	"the cli runner calibrates, isolates and resumes the session",
	async () => {
		let calls = /** @type {{ args: string[], env: { CLAUDE_CODE_MAX_OUTPUT_TOKENS?: string }, input: string }[]} */([])/**/
		let replies = [ first, first, second ]
		let runner = create_claude_cli(
			{
				dir: mkdtempSync(join(tmpdir(), "bench-")),
				exec: async (args, input, _, env) => {
					calls.push({ args, env, input })
					return {
						code: 0,
						stderr: "",
						stdout: JSON.stringify(replies[calls.length - 1])
					}
				}
			}
		)
		await runner.calibrate()
		expect(runner.overhead).toBe(666 - 16)
		let conversation = runner.start("system")
		await conversation.send("one")
		let retry = await conversation.send("two")
		expect(retry.usage.input).toBe(1071 - 650)
		let [ , one, two ] = calls
		expect(one?.args).toContain("--session-id")
		expect(two?.args).toContain("--resume")
		expect(two?.args).not.toContain("--session-id")
		for (let call of calls) {
			expect(call.args).toEqual(
				expect.arrayContaining(
					[
						"--safe-mode",
						"--strict-mcp-config",
						"--disable-slash-commands",
						"--tools",
						"--effort",
						"high"
					]
				)
			)
			expect(call.env.CLAUDE_CODE_MAX_OUTPUT_TOKENS).toBe("16000")
		}
		expect(two?.input).toBe("two")
	}
)
test(
	"the transcript fallback carries the earlier answer in the prompt",
	async () => {
		let calls = /** @type {{ args: string[], input: string }[]} */([])/**/
		let runner = create_claude_cli(
			{
				dir: mkdtempSync(join(tmpdir(), "bench-")),
				exec: async (args, input) => {
					calls.push({ args, input })
					return { code: 0, stderr: "", stdout: JSON.stringify(first) }
				},
				transcript: true
			}
		)
		let conversation = runner.start("system")
		await conversation.send("one")
		await conversation.send("two")
		expect(calls[1]?.input).toContain("<previous_answer>")
		expect(calls[1]?.input).toContain("two")
		expect(calls[1]?.args).not.toContain("--resume")
	}
)