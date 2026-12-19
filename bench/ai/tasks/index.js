import fs from "node:fs"
/** @import { Task } from "../private.d.ts" */
let root = new URL("./", import.meta.url)
/** @type {Promise<import("playwright-core").Browser> | undefined} */
let browser
/**
 * @param {import("../runner/types.d.ts").TaskInfo} info
 * @param {string} arm
 * @param {string} html
 * @returns {Promise<import("../runner/types.d.ts").CheckResult>}
 */
export async function check_html(info, arm, html) {
	let { check_compliance } = await import("../check/compliance.js")
	let { launch } = await import("../check/browser.js")
	let { run_task } = await import("../check/task.js")
	let { classify } = await import("../check/classify.js")
	browser ??= launch()
	let task = find_task(info.id)
	let run = await run_task(await browser, task, html)
	let broken = run.results.filter(item => !item.ok)
	let failed = [
		...check_compliance(arm, html).map(message => ({ id: "compliance", message })),
		...broken.map(item => ({ id: item.name, message: item.message }))
	]
	let { categories } = classify(
		{
			css: run.css,
			failures: broken.map(
				item => ({
					id: item.name,
					property: item.name.replace(/ \[[^\]]*\]$/, "").split(" ")
						.pop() ?? ""
				})
			),
			html
		}
	)
	return { categories, failed, ok: !failed.length }
}
/**
 * @param {string} id
 * @returns {Task}
 */
function find_task(id) {
	let found = all_tasks.find(task => task.id === id)
	if (!found) {
		throw new Error(`unknown task: ${id}`)
	}
	return found
}
/**
 * @param {Task} task
 * @returns {"base" | "dev" | "holdout" | "large"}
 */
function group_of(task) {
	return task.holdout ? "holdout" : task.group ?? "dev"
}
/** @returns {Promise<Task[]>} */
export async function load_tasks() {
	let ids = fs.readdirSync(root, { withFileTypes: true })
		.filter(entry => entry.isDirectory())
		.map(entry => entry.name)
		.sort()
	return Promise.all(
		ids.map(
			id => import(new URL(`./${id}/task.js`, root).href)
		)
	)
}
/**
 * @param {string} id
 * @param {"broken" | "golden" | "seed"} kind
 * @param {string} arm
 * @returns {string}
 */
export function read_page(id, kind, arm) {
	let name = arm === "click-noguide" ? "click" : arm
	return fs.readFileSync(
		new URL(`./${id}/${kind}.${name}.html`, root),
		"utf8"
	)
}
/**
 * @param {import("../runner/types.d.ts").TaskInfo} task
 * @param {string} arm
 * @returns {string}
 */
export function seed_html(task, arm) {
	if (!task.seed_of) {
		throw new Error(`task ${task.id} has no seed`)
	}
	return read_page(task.seed_of, "golden", arm)
}
/**
 * @param {string} selector
 * @returns {import("../runner/types.d.ts").TaskInfo[]}
 */
export function select_tasks(selector) {
	let picked = selector === "all"
		? all_tasks.filter(task => group_of(task) !== "large")
		: selector === "large"
			? all_tasks.filter(
				task => group_of(task) === "large" && task.kind === "edit"
			)
			: [ "base", "dev", "holdout" ].includes(selector)
				? all_tasks.filter(task => group_of(task) === selector)
				: selector.split(",").map(id => find_task(id.trim()))
	return picked.map(
		task => ({
			holdout: task.holdout,
			id: task.id,
			kind: task.kind,
			prompt: task.prompt,
			...task.seed_of ? { seed_of: task.seed_of } : {}
		})
	)
}
let all_tasks = await load_tasks()