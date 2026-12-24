import { api_cost } from "./price.js"
import { seeded_random } from "./run.js"
import { readFileSync, writeFileSync } from "node:fs"
const max_output = 16000
/**
 * @param {ModelTrial[]} trials
 * @returns {string[]}
 */
function arm_rows(trials) {
	const arms = [ ...new Set(trials.map(({ arm }) => arm)) ]
	const rows = [
		"| arm | trials | pass@1 | 90% interval | pass@2 | input/trial | output/trial | cost/trial | cost/passed |",
		"|---|---|---|---|---|---|---|---|---|"
	]
	for (const arm of arms) {
		const own = trials.filter(trial => trial.arm === arm)
		const usage = own.map(trial => trial_usage(trial, trial.model))
		const passed = own.filter(({ pass2 }) => pass2).length
		const [ low, high ] = bootstrap_interval(own.map(({ pass1 }) => pass1))
		const total = usage.reduce((sum, { cost }) => sum + cost, 0)
		rows.push(
			`| ${arm} | ${own.length} | ${percent(own.filter(({ pass1 }) => pass1).length / own.length)} | ${percent(low)} to ${percent(high)} | ${percent(passed / own.length)} | ${mean(usage.map(({ input }) => input)).toFixed(0)} | ${mean(usage.map(({ output }) => output)).toFixed(0)} | ${dollars(mean(usage.map(({ cost }) => cost)))} | ${passed ? dollars(total / passed) : "n/a"} |`
		)
	}
	return rows
}
/** @import { ModelTrial, Results, TrialRecord } from "./runner/types.d.ts" */
/**
 * @param {boolean[]} outcomes
 * @param {number} [rounds]
 * @returns {[number, number]}
 */
export function bootstrap_interval(outcomes, rounds = 2000) {
	if (!outcomes.length) {
		return [ 0, 0 ]
	}
	const random = seeded_random(7)
	const rates = []
	for (let round = 0; round < rounds; round++) {
		let passed = 0
		for (let count = 0; count < outcomes.length; count++) {
			if (outcomes[Math.floor(random() * outcomes.length)]) {
				passed++
			}
		}
		rates.push(passed / outcomes.length)
	}
	rates.sort((a, b) => a - b)
	return [ rates[Math.floor(rounds * 0.05)] ?? 0, rates[Math.ceil(rounds * 0.95) - 1] ?? 0 ]
}
/**
 * @param {Results[]} list
 * @returns {string}
 */
export function build_report(list) {
	const models = [ ...new Set(list.map(({ meta }) => meta.model)) ]
	const trials = list.flatMap(
		({ meta, trials: own }) => own.map(
			trial => ({
				...trial,
				arm: models.length > 1 ? `${trial.arm} (${meta.model})` : trial.arm,
				model: meta.model
			})
		)
	)
	const main = trials.filter(own => !own.holdout)
	const holdout = trials.filter(own => own.holdout)
	const dates = [ ...new Set(list.map(({ meta }) => meta.date)) ].join(", ")
	const guides = [
		...new Set(list.map(({ meta }) => `${meta.guide.hash} (${meta.guide.tokens} tokens)`))
	].join(", ")
	const lines = [
		"# AI bench report",
		"",
		`- Date: ${dates}`,
		`- Model: ${models.join(", ")}, effort ${[ ...new Set(list.map(({ meta }) => meta.effort)) ].join(", ")}`,
		`- Runner: ${[ ...new Set(list.map(({ meta }) => meta.runner)) ].join(", ")}`,
		`- Guide: ${guides}`,
		`- Tasks: ${[ ...new Set(trials.map(({ task }) => task)) ].join(", ")}`,
		`- Runs per task and arm: ${Math.max(...list.map(({ meta }) => meta.runs))}`,
		`- Overhead subtracted per request: ${[ ...new Set(list.map(({ meta }) => meta.overhead)) ].join(", ")} tokens`,
		`- Runaway trials: ${trials.filter(own => trial_usage(own, own.model).runaway).length} of ${trials.length} (an attempt over ${max_output} output tokens)`,
		"",
		"Cost is API list price of the tokens sent and received, without caching. Cost per passed trial counts a trial that passed on either attempt.",
		"",
		"## Arms",
		"",
		...arm_rows(main),
		"",
		"## pass@1 by task",
		"",
		...matrix_rows(main),
		"",
		"## Click CSS failure categories",
		"",
		...category_rows(main)
	]
	if (holdout.length) {
		lines.push(
			"",
			"## Hold-out tasks",
			"",
			...arm_rows(holdout),
			"",
			...matrix_rows(holdout),
			"",
			...category_rows(holdout)
		)
	}
	return `${lines.join("\n")}\n`
}
/**
 * @param {TrialRecord[]} trials
 * @returns {string[]}
 */
function category_rows(trials) {
	const rows = []
	const names = [ ...new Set(trials.map(own => own.arm)) ]
	for (const arm of names.filter(name => name.startsWith("click"))) {
		/** @type {Record<string, number>} */
		const counts = {}
		for (const trial of trials.filter(own => own.arm === arm)) {
			for (const category of trial.categories) {
				counts[category] = (counts[category] ?? 0) + 1
			}
		}
		const entries = Object.entries(counts).sort((a, b) => b[1] - a[1])
		rows.push(
			`- ${arm}: ${entries.length ? entries.map(([ category, count ]) => `${category} ${count}`).join(", ") : "none"}`
		)
	}
	return rows
}
/**
 * @param {number} value
 * @returns {string}
 */
function dollars(value) {
	return `$${value.toFixed(3)}`
}
/**
 * @param {TrialRecord[]} trials
 * @returns {string[]}
 */
function matrix_rows(trials) {
	const arms = [ ...new Set(trials.map(({ arm }) => arm)) ]
	const tasks = [ ...new Set(trials.map(({ task }) => task)) ]
	const rows = [ `| task | ${arms.join(" | ")} |`, `|---|${arms.map(() => "---").join("|")}|` ]
	for (const task of tasks) {
		const cells = arms.map(
			arm => {
				const own = trials.filter(trial => trial.task === task && trial.arm === arm)
				return own.length
					? percent(own.filter(({ pass1 }) => pass1).length / own.length)
					: "-"
			}
		)
		rows.push(`| ${task} | ${cells.join(" | ")} |`)
	}
	return rows
}
/**
 * @param {number[]} numbers
 * @returns {number}
 */
function mean(numbers) {
	return numbers.length
		? numbers.reduce((sum, value) => sum + value, 0) / numbers.length
		: 0
}
/**
 * @param {number} value
 * @returns {string}
 */
function percent(value) {
	return `${(value * 100).toFixed(1)}%`
}
/**
 * @param {TrialRecord} trial
 * @param {string} model
 * @returns {{ cost: number, input: number, output: number, runaway: boolean }}
 */
export function trial_usage(trial, model) {
	let input = 0
	let output = 0
	for (const { usage } of trial.attempts) {
		input += usage.input
		output += usage.output
	}
	return {
		cost: api_cost(model, { input, output }),
		input,
		output,
		runaway: trial.attempts.some(({ usage }) => usage.output > max_output)
	}
}
/**
 * @param {string[]} files
 * @param {string} out
 * @returns {void}
 */
export function write_report(files, out) {
	/** @type {Results[]} */
	const list = files.map(file => JSON.parse(readFileSync(file, "utf8")))
	if (!list.length) {
		throw new Error("no results files")
	}
	writeFileSync(out, build_report(list))
}