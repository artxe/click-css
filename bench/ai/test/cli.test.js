import { run_trial } from "../run.js"
import { create_fake } from "../runner/fake.js"
import {
	check_html,
	load_tasks,
	read_page,
	seed_html,
	select_tasks
} from "../tasks/index.js"
import { expect, test } from "vitest"
let modules = await load_tasks()
/**
 * @param {string} html
 * @returns {string}
 */
function fenced(html) {
	return `\`\`\`html\n${html}\n\`\`\``
}
/**
 * @param {string} id
 * @returns {import("../runner/types.d.ts").TaskInfo}
 */
function one(id) {
	let [ task ] = select_tasks(id)
	if (!task) {
		throw new Error(`missing ${id}`)
	}
	return task
}
test(
	"a broken page fails the check and reports the failed assertion",
	async () => {
		let task = one("card")
		let result = await check_html(task, "click", read_page("card", "broken", "click"))
		expect(result.ok).toBe(false)
		expect(result.failed.length).toBeGreaterThan(0)
	}
)
test(
	"a comma-separated selector picks those tasks in order",
	() => {
		expect(select_tasks("table,card").map(task => task.id)).toEqual([ "table", "card" ])
	}
)
test(
	"a page that breaks the arm rules fails the check",
	async () => {
		let task = one("card")
		let html = read_page("card", "golden", "click").replace("</head>", "<style>p{color:red}</style></head>")
		let result = await check_html(task, "click", html)
		expect(result.ok).toBe(false)
		expect(result.failed.map(item => item.id)).toContain("compliance")
	}
)
test(
	"a trial on the fake runner passes through the task book with a golden page",
	async () => {
		let task = one("card")
		let runner = create_fake(
			{
				script: () => fenced(read_page("card", "golden", "click"))
			}
		)
		let record = await run_trial(
			{
				check: html => check_html(task, "click", html),
				runner,
				spec: {
					arm: "click",
					edit: false,
					run: 1,
					system: "sys",
					task,
					user: task.prompt
				}
			}
		)
		expect(record).toMatchObject({ failed: [], pass1: true, pass2: true })
		expect(runner.calls).toHaveLength(1)
	}
)
test(
	"an unknown task id fails the selection",
	() => {
		expect(() => select_tasks("card,nope")).toThrow(/nope/)
	}
)
test(
	"dev, base and holdout select their groups and all selects every task outside the large pages",
	() => {
		expect(select_tasks("all").map(task => task.id)).toEqual(
			modules.filter(task => task.group !== "large").map(task => task.id)
		)
		expect(select_tasks("large").map(task => task.id)).toEqual(
			[
				"docs-cards",
				"docs-code",
				"docs-note",
				"docs-row",
				"docs-rows"
			]
		)
		expect(select_tasks("dev").map(task => task.id)).toEqual(
			[
				"article",
				"cq",
				"edit-nav",
				"files",
				"gallery",
				"grids",
				"shrink",
				"theme"
			]
		)
		expect(select_tasks("base").map(task => task.id)).toEqual(
			[ "card", "edit-card", "modal", "nav", "states", "table" ]
		)
		expect(select_tasks("holdout").map(task => task.id)).toEqual([ "edit-table", "form", "layout" ])
	}
)
test(
	"the seed of an edit task is the golden page of its base task",
	() => {
		let edit = select_tasks("all").find(task => task.seed_of)
		expect(edit?.kind).toBe("edit")
		if (!edit?.seed_of) {
			throw new Error("no edit task")
		}
		expect(seed_html(edit, "click")).toBe(read_page(edit.seed_of, "golden", "click"))
	}
)