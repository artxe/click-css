import { plan_trials, run_all, run_trial } from "../run.js"
import { create_fake } from "../runner/fake.js"
import { mkdtempSync, readFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { expect, test } from "vitest"
let card = {
	id: "card",
	kind: /** @type {const} */("create")/**/,
	prompt: "make a card"
}
let edit_task = {
	id: "edit-card",
	kind: /** @type {const} */("edit")/**/,
	prompt: "recolor",
	seed_of: "card"
}
let good = "```html\n<h1>ok</h1>\n```"
let bad = "```html\n<h1>bad</h1>\n```"
/**
 * @param {string} html
 * @returns {Promise<{ categories: string[], failed: { id: string, message: string }[], ok: boolean }>}
 */
async function check(html) {
	let ok = html.includes("ok")
	return {
		categories: ok ? [] : [ "value" ],
		failed: ok ? [] : [ { id: "title", message: "title must say ok" } ],
		ok
	}
}
/**
 * @param {string} from
 * @param {string} to
 * @returns {string}
 */
function edits(from, to) {
	return `<<<<<<< SEARCH\n${from}\n=======\n${to}\n>>>>>>> REPLACE`
}
/** @returns {Promise<void>} */
async function sleep() {}
/** @type {import("../runner/types.d.ts").TrialSpec} */
let spec = {
	arm: "plain",
	edit: false,
	run: 1,
	system: "sys",
	task: card,
	user: "make a card"
}
test(
	"a rate limit waits and repeats the same request without counting it",
	async () => {
		let waits = /** @type {number[]} */([])/**/
		let runner = create_fake({ limit_first: 2, script: () => good })
		let record = await run_trial(
			{
				check,
				runner,
				sleep: async ms => {
					waits.push(ms)
				},
				spec,
				wait_ms: 100
			}
		)
		expect(waits).toEqual([ 100, 200 ])
		expect(record.pass1).toBe(true)
		expect(runner.calls).toHaveLength(1)
	}
)
test(
	"a trial that fails then passes on the retry records both attempts",
	async () => {
		let runner = create_fake({ script: (_, __, turn) => turn ? good : bad })
		let record = await run_trial({ check, runner, sleep, spec })
		expect(record).toMatchObject(
			{
				categories: [ "value" ],
				failed: [ "title" ],
				pass1: false,
				pass2: true
			}
		)
		expect(record.attempts).toHaveLength(2)
		expect(runner.calls[1]?.user).toContain("title must say ok")
	}
)
test(
	"a trial that passes first time makes one request",
	async () => {
		let runner = create_fake({ script: () => good })
		let record = await run_trial({ check, runner, sleep, spec })
		expect(record).toMatchObject({ pass1: true, pass2: true })
		expect(runner.calls).toHaveLength(1)
	}
)
test(
	"an answer with no html block fails with the format category and is retried",
	async () => {
		let runner = create_fake({ script: (_, __, turn) => turn ? good : "sorry" })
		let record = await run_trial({ check, runner, sleep, spec })
		expect(record).toMatchObject(
			{ categories: [ "format" ], pass1: false, pass2: true }
		)
	}
)
test(
	"an edit task applies edit blocks to the seed and retries against the edited page",
	async () => {
		let runner = create_fake(
			{
				script: (_, __, turn) => turn
					? edits("<h1>bad</h1>", "<h1>ok</h1>")
					: edits("<h1>seed</h1>", "<h1>bad</h1>")
			}
		)
		let record = await run_trial(
			{
				check,
				runner,
				sleep,
				spec: {
					...spec,
					edit: true,
					seed: "<h1>seed</h1>",
					task: edit_task
				}
			}
		)
		expect(record).toMatchObject({ pass1: false, pass2: true })
	}
)
test(
	"an interrupted run resumes by skipping finished trials",
	async () => {
		let file = join(mkdtempSync(join(tmpdir(), "bench-")), "r.json")
		let meta = {
			date: "2026-12-18",
			effort: "high",
			guide: { hash: "abc", tokens: 1 },
			model: "claude-opus-5-5",
			name: "r",
			overhead: 0,
			runner: "fake",
			runs: 2
		}
		let specs = [ 1, 2 ].map(run => ({ ...spec, run }))
		let first = create_fake({ script: () => good })
		await run_all(
			{
				check: (_, html) => check(html),
				file,
				meta,
				runner: first,
				sleep,
				specs: specs.slice(0, 1)
			}
		)
		let second = create_fake({ script: () => good })
		let results = await run_all(
			{
				check: (_, html) => check(html),
				concurrency: 4,
				file,
				meta,
				runner: second,
				sleep,
				specs
			}
		)
		expect(second.calls).toHaveLength(1)
		expect(results.trials.map(({ run }) => run).sort()).toEqual([ 1, 2 ])
		expect(JSON.parse(readFileSync(file, "utf8")).trials).toHaveLength(2)
		await expect(
			run_all(
				{
					check: (_, html) => check(html),
					file,
					meta: { ...meta, guide: { hash: "other", tokens: 1 } },
					runner: second,
					sleep,
					specs
				}
			)
		).rejects.toThrow()
	}
)
test(
	"each attempt's answer is saved under the task, arm, run and attempt",
	async () => {
		let answers_dir = mkdtempSync(join(tmpdir(), "answers-"))
		let runner = create_fake({ script: (_, __, turn) => turn ? good : bad })
		await run_trial({ answers_dir, check, runner, sleep, spec })
		expect(
			readFileSync(join(answers_dir, "card-plain-1-1.html"), "utf8")
		).toBe("<h1>bad</h1>")
		expect(
			readFileSync(join(answers_dir, "card-plain-1-2.html"), "utf8")
		).toBe("<h1>ok</h1>")
	}
)
test(
	"results are saved to a file whose folder does not exist yet",
	async () => {
		let file = join(
			mkdtempSync(join(tmpdir(), "bench-")),
			"results",
			"x.json"
		)
		let meta = {
			date: "2026-12-18",
			effort: "high",
			guide: { hash: "abc", tokens: 1 },
			model: "claude-opus-5-5",
			name: "x",
			overhead: 0,
			runner: "fake",
			runs: 1
		}
		await run_all(
			{
				check: (_, html) => check(html),
				file,
				meta,
				runner: create_fake({ script: () => good }),
				sleep,
				specs: [ spec ]
			}
		)
		expect(JSON.parse(readFileSync(file, "utf8")).trials).toHaveLength(1)
	}
)
test(
	"trials are planned for every task, arm and run in a seeded order",
	() => {
		let plan = plan_trials(
			{
				arms: [ "plain", "click" ],
				runs: 3,
				seed: 5,
				tasks: [ card, edit_task ]
			}
		)
		expect(plan).toHaveLength(12)
		expect(
			plan.map(({ arm, run, task }) => `${task.id}|${arm}|${run}`).sort()
		).toHaveLength(
			new Set(
				plan.map(({ arm, run, task }) => `${task.id}|${arm}|${run}`)
			).size
		)
		expect(
			plan_trials(
				{
					arms: [ "plain", "click" ],
					runs: 3,
					seed: 5,
					tasks: [ card, edit_task ]
				}
			)
		).toEqual(plan)
		expect(plan.map(({ arm }) => arm).join()).not.toBe(
			[ ...plan ].map(({ arm }) => arm).sort()
				.join()
		)
	}
)