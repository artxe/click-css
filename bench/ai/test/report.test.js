import {
	bootstrap_interval,
	build_report,
	trial_usage
} from "../report.js"
import { fake_usage } from "../runner/fake.js"
import { expect, test } from "vitest"
/**
 * @param {string} task
 * @param {string} arm
 * @param {boolean} pass1
 * @param {boolean} pass2
 * @param {{ categories?: string[], holdout?: boolean }} [extra]
 * @returns {import("../runner/types.d.ts").TrialRecord}
 */
function trial(
	task,
	arm,
	pass1,
	pass2,
	{ categories = [], holdout = false } = {}
) {
	return {
		arm,
		attempts: [
			{
				categories,
				failed: [],
				ms: 1,
				pass: pass1,
				usage: fake_usage(1000, 500)
			}
		],
		categories,
		failed: [],
		holdout,
		key: `${task}|${arm}|${Math.random()}`,
		ms: 1,
		pass1,
		pass2,
		run: 1,
		task
	}
}
let meta = {
	date: "2026-12-18",
	effort: "high",
	guide: { hash: "abc12345", tokens: 4110 },
	model: "claude-opus-5-5",
	name: "n",
	overhead: 592,
	runner: "claude-cli",
	runs: 2
}
test(
	"a bootstrap interval brackets the observed rate and is stable",
	() => {
		let outcomes = [ true, true, true, false, false, true, true, false, true, true ]
		let [ low, high ] = bootstrap_interval(outcomes)
		expect(low).toBeLessThanOrEqual(0.7)
		expect(high).toBeGreaterThanOrEqual(0.7)
		expect(bootstrap_interval(outcomes)).toEqual([ low, high ])
		expect(bootstrap_interval([ true, true, true ])).toEqual([ 1, 1 ])
	}
)
test(
	"a trial with an attempt over 16000 output tokens is flagged and counted",
	() => {
		let over = trial("card", "plain", true, true)
		let edge = trial("card", "plain", true, true)
		let under = trial("card", "plain", true, true)
		for (let attempt of over.attempts) {
			attempt.usage = fake_usage(1000, 16001)
		}
		for (let attempt of edge.attempts) {
			attempt.usage = fake_usage(1000, 16000)
		}
		expect(trial_usage(over, meta.model).runaway).toBe(true)
		expect(trial_usage(edge, meta.model).runaway).toBe(false)
		expect(trial_usage(under, meta.model).runaway).toBe(false)
		let text = build_report([ { meta, trials: [ over, edge, under ] } ])
		expect(text).toContain("- Runaway trials: 1 of 3")
	}
)
test(
	"results files of different models are priced by their own model and shown apart",
	() => {
		let haiku = { ...meta, model: "claude-haiku-5-5" }
		let text = build_report(
			[
				{ meta, trials: [ trial("card", "plain", true, true) ] },
				{
					meta: haiku,
					trials: [ trial("card", "plain", true, true) ]
				}
			]
		)
		expect(text).toContain("| plain (claude-opus-5-5) | 1 | 100.0% |")
		expect(text).toContain("| plain (claude-haiku-5-5) | 1 | 100.0% |")
		expect(text).toContain("| 1000 | 500 | $0.014 | $0.014 |")
		expect(text).toContain("| 1000 | 500 | $0.000 | $0.000 |")
		expect(text).toContain("- Model: claude-opus-5-5, claude-haiku-5-5")
	}
)
test(
	"the report states pass rates, cost and failure categories per arm",
	() => {
		let trials = [
			trial("card", "plain", true, true),
			trial("card", "plain", false, true),
			trial("card", "click", false, false, { categories: [ "value" ] }),
			trial("card", "click", true, true),
			trial("form", "plain", true, true, { holdout: true })
		]
		let text = build_report([ { meta, trials } ])
		expect(text).toContain("abc12345 (4110 tokens)")
		expect(text).toContain("| plain | 2 | 50.0% |")
		expect(text).toContain("| 100.0% | 1000 | 500 | $0.014 | $0.014 |")
		expect(text).toContain("- click: value 1")
		expect(text).toContain("## Hold-out tasks")
		expect(text).toMatch(/\| card \| 50\.0% \| 50\.0% \|/)
	}
)