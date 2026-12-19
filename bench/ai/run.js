import { apply_edits, extract_html } from "./answer.js"
import { retry_prompt } from "./arms.js"
import { createHash } from "node:crypto"
import {
	existsSync,
	mkdirSync,
	readFileSync,
	renameSync,
	writeFileSync
} from "node:fs"
import { dirname, join } from "node:path"
/** @import { Answer } from "./private.d.ts" */
/** @import { Attempt, CheckResult, Meta, Reply, Results, Runner, TaskInfo, TrialRecord, TrialSpec } from "./runner/types.d.ts" */
/**
 * @param {string} text
 * @returns {string}
 */
export function hash_text(text) {
	return createHash("sha256").update(text)
		.digest("hex")
		.slice(0, 8)
}
/**
 * @param {Answer} answer
 * @returns {answer is { category: "format" | "apply", message: string }}
 */
function is_failed(answer) {
	return "category" in answer
}
/**
 * @param {string} file
 * @param {Meta} meta
 * @returns {Results}
 */
export function load_results(file, meta) {
	if (!existsSync(file)) {
		return { meta, trials: [] }
	}
	/** @type {Results} */
	let saved = JSON.parse(readFileSync(file, "utf8"))
	if (saved.meta.guide.hash !== meta.guide.hash || saved.meta.model !== meta.model || saved.meta.effort !== meta.effort) {
		throw new Error(
			`${file} was made with another guide, model or effort`
		)
	}
	return saved
}
/**
 * @param {() => Promise<Reply>} call
 * @param {(ms: number) => Promise<void>} sleep
 * @param {number} wait_ms
 * @returns {Promise<Reply>}
 */
async function patient(call, sleep, wait_ms) {
	for (let waited = 0; ; waited++) {
		try {
			return await call()
		} catch (error) {
			if (!(/** @type {{ rate_limited?: boolean }} */(error)/**/?.rate_limited) || waited >= 30) {
				throw error
			}
			await sleep(wait_ms * Math.min(waited + 1, 10))
		}
	}
}
/**
 * @param {{ arms: string[], runs: number, seed?: number, tasks: TaskInfo[] }} options
 * @returns {{ arm: string, run: number, task: TaskInfo }[]}
 */
export function plan_trials({ arms, runs, seed = 1, tasks }) {
	let all = []
	for (let task of tasks) {
		for (let arm of arms) {
			for (let run = 1; run <= runs; run++) {
				all.push({ arm, run, task })
			}
		}
	}
	return shuffle(all, seed)
}
/**
 * @param {{
 *   answers_dir?: string
 *   check: (spec: TrialSpec, html: string) => Promise<CheckResult>
 *   concurrency?: number
 *   file: string
 *   meta: Meta
 *   on_trial?: (record: TrialRecord, done: number, total: number) => void
 *   runner: Runner
 *   sleep?: (ms: number) => Promise<void>
 *   specs: TrialSpec[]
 *   wait_ms?: number
 * }} options
 * @returns {Promise<Results>}
 */
export async function run_all(
	{
		answers_dir,
		check,
		concurrency = 4,
		file,
		meta,
		on_trial,
		runner,
		sleep,
		specs,
		wait_ms
	}
) {
	let results = load_results(file, meta)
	let finished = new Set(results.trials.map(({ key }) => key))
	let pending = specs.filter(spec => !finished.has(trial_key(spec)))
	let total = specs.length
	let next = 0
	let saving = Promise.resolve()
	let workers = []
	for (let index = 0; index < Math.min(concurrency, pending.length); index++) {
		workers.push(worker())
	}
	await Promise.all(workers)
	save_results(file, results)
	return results
	/** @returns {Promise<void>} */
	async function worker() {
		while (next < pending.length) {
			let spec = /** @type {TrialSpec} */(pending[next++])/**/
			let record = await run_trial(
				{
					answers_dir,
					check: html => check(spec, html),
					runner,
					sleep,
					spec,
					wait_ms
				}
			)
			results.trials.push(record)
			saving = saving.then(() => save_results(file, results))
			await saving
			on_trial?.(record, results.trials.length, total)
		}
	}
}
/**
 * @param {{
 *   answers_dir?: string | undefined
 *   check: (html: string) => Promise<CheckResult>
 *   runner: Runner
 *   sleep?: ((ms: number) => Promise<void>) | undefined
 *   spec: TrialSpec
 *   wait_ms?: number | undefined
 * }} options
 * @returns {Promise<TrialRecord>}
 */
export async function run_trial(
	{
		answers_dir,
		check,
		runner,
		sleep = ms => new Promise(done => setTimeout(done, ms)),
		spec,
		wait_ms = 30000
	}
) {
	let { arm, edit, run, seed = "", task } = spec
	let conversation = runner.start(spec.system)
	let base = seed
	/** @type {Attempt[]} */
	let attempts = []
	/** @type {{ message: string }[]} */
	let failures = []
	let user = spec.user
	for (let number = 1; number <= 2; number++) {
		let reply = await patient(() => conversation.send(user), sleep, wait_ms)
		let answer = edit ? apply_edits(base, reply.text) : extract_html(reply.text)
		if (answers_dir) {
			mkdirSync(answers_dir, { recursive: true })
			writeFileSync(
				join(
					answers_dir,
					`${task.id}-${arm}-${run}-${number}.html`
				),
				is_failed(answer) ? reply.text : answer.html
			)
		}
		/** @type {string[]} */
		let failed = []
		/** @type {string[]} */
		let categories = []
		failures = []
		if (is_failed(answer)) {
			failed = [ answer.category ]
			categories = [ answer.category ]
			failures = [ { message: answer.message } ]
		} else {
			let result = await check(answer.html)
			failed = result.failed.map(({ id }) => id)
			categories = result.categories
			failures = result.failed
			base = answer.html
		}
		attempts.push(
			{
				categories,
				failed,
				ms: reply.ms,
				pass: !failed.length,
				usage: reply.usage
			}
		)
		if (!failed.length) {
			break
		}
		user = retry_prompt(
			failures.map(({ message }) => `- ${message}`).join("\n"),
			edit
		)
	}
	let [ first, second ] = attempts
	return {
		arm,
		attempts,
		categories: first?.categories ?? [],
		failed: first?.failed ?? [],
		holdout: Boolean(task.holdout),
		key: trial_key(spec),
		ms: attempts.reduce((sum, { ms }) => sum + ms, 0),
		pass1: Boolean(first?.pass),
		pass2: Boolean(first?.pass || second?.pass),
		run,
		task: task.id
	}
}
/**
 * @param {string} file
 * @param {Results} results
 * @returns {void}
 */
export function save_results(file, results) {
	mkdirSync(dirname(file), { recursive: true })
	writeFileSync(
		`${file}.tmp`,
		`${JSON.stringify(results, null, "\t")}\n`
	)
	renameSync(`${file}.tmp`, file)
}
/**
 * @param {number} seed
 * @returns {() => number}
 */
export function seeded_random(seed) {
	let state = seed >>> 0
	return () => {
		state = state + 0x6D2B79F5 >>> 0
		let t = state
		t = Math.imul(t ^ t >>> 15, t | 1)
		t ^= t + Math.imul(t ^ t >>> 7, t | 61)
		return ((t ^ t >>> 14) >>> 0) / 4294967296
	}
}
/**
 * @template T
 * @param {T[]} list
 * @param {number} seed
 * @returns {T[]}
 */
export function shuffle(list, seed) {
	let random = seeded_random(seed)
	let copy = [ ...list ]
	for (let index = copy.length - 1; index > 0; index--) {
		let other = Math.floor(random() * (index + 1))
		let held = /** @type {T} */(copy[index])/**/
		copy[index] = /** @type {T} */(copy[other])/**/
		copy[other] = held
	}
	return copy
}
/**
 * @param {{ arm: string, run: number, task: TaskInfo }} spec
 * @returns {string}
 */
export function trial_key({ arm, run, task }) {
	return `${task.id}|${arm}|${run}`
}