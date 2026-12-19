/** @import { Reply, Runner, Usage } from "./types.d.ts" */
/**
 * @param {{ limit_first?: number, script: (system: string, user: string, turn: number) => string }} options
 * @returns {Runner & { calls: { system: string, turn: number, user: string }[] }}
 */
export function create_fake({ limit_first = 0, script }) {
	let limited = 0
	let calls = /** @type {{ system: string, turn: number, user: string }[]} */([])/**/
	return {
		calibrate: async () => {},
		calls,
		effort: "high",
		model: "claude-opus-5-5",
		name: "fake",
		overhead: 0,
		start(system) {
			let turn = 0
			return {
				async send(user) {
					if (limited < limit_first) {
						limited++
						throw Object.assign(new Error("rate limited"), { rate_limited: true })
					}
					calls.push({ system, turn, user })
					let text = script(system, user, turn)
					turn++
					return /** @type {Reply} */({
						ms: 10,
						raw: null,
						text,
						usage: fake_usage(100 + user.length, text.length)
					})/**/
				}
			}
		}
	}
}
/**
 * @param {number} input
 * @param {number} output
 * @returns {Usage}
 */
export function fake_usage(input, output) {
	return {
		cache_read: 0,
		cache_write: input,
		cost_reported: 0,
		input,
		other_models: {},
		output,
		thinking: 0
	}
}