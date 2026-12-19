import { launch } from "../check/browser.js"
import { check_compliance } from "../check/compliance.js"
import { run_task } from "../check/task.js"
import { load_tasks, read_page } from "../tasks/index.js"
import {
	afterAll,
	beforeAll,
	describe,
	expect,
	test
} from "vitest"
let arms = [ "plain", "tailwind", "click" ]
/** @type {import("playwright-core").Browser} */
let browser
beforeAll(
	async () => {
		browser = await launch()
	}
)
afterAll(
	async () => {
		await browser.close()
	}
)
let tasks = await load_tasks()
test(
	"a bordered form still has its fields filling its width",
	async () => {
		let form = tasks.find(task => task.id === "form")
		if (!form) {
			throw new Error("missing form task")
		}
		let html = read_page("form", "golden", "click").replace(
			"</head>",
			"<style>#form{border:1px solid #000}</style></head>"
		)
		let run = await run_task(browser, form, html)
		expect(failed(run.results)).toEqual([])
	}
)
/**
 * @param {import("../private.d.ts").TaskResult[]} results
 * @returns {string[]}
 */
function failed(results) {
	return results.filter(item => !item.ok).map(item => item.name)
}
test(
	"a throwing check fails the trial instead of rejecting",
	async () => {
		let run = await run_task(
			browser,
			{
				async checks() {
					throw new Error("boom\nmore")
				}
			},
			"<p>x</p>"
		)
		expect(run.results).toEqual(
			[
				{ actual: "", message: "boom", name: "checks", ok: false }
			]
		)
	}
)
describe(
	"tasks",
	() => {
		for (let task of tasks) {
			describe(
				task.id,
				() => {
					for (let arm of arms) {
						test(
							`${arm} golden passes every assertion and compliance`,
							async () => {
								let html = read_page(task.id, "golden", arm)
								let run = await run_task(browser, task, html)
								expect(failed(run.results)).toEqual([])
								expect(run.results.length).toBeGreaterThan(0)
								expect(run.network).toEqual([])
								expect(run.errors).toEqual([])
								expect(check_compliance(arm, html)).toEqual([])
							}
						)
						test(
							`${arm} broken fails exactly its target`,
							async () => {
								let html = read_page(task.id, "broken", arm)
								let run = await run_task(browser, task, html)
								expect(failed(run.results)).toEqual([ task.broken_target ])
								expect(check_compliance(arm, html)).toEqual([])
							}
						)
						if (task.seed_of) {
							test(
								`${arm} seed passes ${task.seed_of}`,
								async () => {
									let base = tasks.find(item => item.id === task.seed_of)
									if (!base) {
										throw new Error(`missing base task ${task.seed_of}`)
									}
									let html = read_page(task.id, "seed", arm)
									expect(html).toBe(read_page(base.id, "golden", arm))
									let run = await run_task(browser, base, html)
									expect(failed(run.results)).toEqual([])
								}
							)
						}
					}
				}
			)
		}
	}
)