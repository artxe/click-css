import { evaluate_in_page } from "./assert.js"
import { open_page } from "./browser.js"
/**
 * @param {[string, Expected][]} entries
 * @returns {({ property: string } & Record<string, unknown>)[]}
 */
function normalize_in_page(entries) {
	let probe = document.createElement("div")
	let reset = "position:absolute;visibility:hidden;outline-style:solid;border-style:solid"
	probe.style.cssText = reset
	document.body.append(probe)
	try {
		return entries.map(
			([ property, value ]) => {
				let spec = typeof value === "string" ? { equals: value } : value
				/** @type {{ property: string } & Record<string, unknown>} */
				let out = { property }
				for (let [ key, text ] of Object.entries(spec)) {
					if (
						(key === "equals" || key === "not")
							&& !property.startsWith("--")
					) {
						probe.style.cssText = reset
						probe.style.setProperty(property, String(text))
						out[key] = getComputedStyle(probe).getPropertyValue(property)
							.trim()
					} else {
						out[key] = text
					}
				}
				return out
			}
		)
	} finally {
		probe.remove()
	}
}
/** @import { Assertion, Expected, Task, TaskResult } from "../private.d.ts" */
/**
 * @param {import("playwright-core").Browser} browser
 * @param {Pick<Task, "checks">} task
 * @param {string} html
 * @param {{ max_ms?: number }} [options]
 * @returns {Promise<{ css: string, errors: string[], network: string[], results: TaskResult[] }>}
 */
export async function run_task(browser, task, html, { max_ms = 2000 } = {}) {
	let { close, errors, network, page } = await open_page(browser, html)
	let css = ""
	/** @type {TaskResult[]} */
	let results = []
	/** @type {Set<string>} */
	let skipped = new Set()
	try {
		try {
			await task.checks(
				page,
				{
					async check(name, message, fn, arg) {
						let found = { actual: "", ok: false }
						let start = Date.now()
						do {
							found = await page.evaluate(
								/** @type {(arg: unknown) => { actual: string, ok: boolean }} */(fn)/**/,
								arg
							)
							if (!found.ok) {
								await page.waitForTimeout(50)
							}
						} while (!found.ok && Date.now() - start < max_ms)
						results.push(
							{ actual: found.actual, message, name, ok: found.ok }
						)
					},
					skip(...names) {
						for (let name of names) {
							skipped.add(name)
						}
					},
					async style(selector, expected, state) {
						let specs = await page.evaluate(normalize_in_page, Object.entries(expected))
						let assertions = /** @type {Assertion[]} */(specs.map(spec => ({ selector, ...spec })))/**/
						let { results: found } = await page.evaluate(evaluate_in_page, { assertions, max_ms })
						found.forEach(
							(item, index) => {
								let property = specs[index]?.property ?? ""
								results.push(
									{
										actual: item.actual,
										message: state ? `(${state}) ${item.message}` : item.message,
										name: `${selector} ${property}${state ? ` [${state}]` : ""}`,
										ok: item.ok
									}
								)
							}
						)
					}
				}
			)
		} catch (error) {
			results.push(
				{
					actual: "",
					message: String(error instanceof Error ? error.message : error).split("\n")[0] ?? "",
					name: "checks",
					ok: false
				}
			)
		}
		css = await page.evaluate(
			() => [ ...document.styleSheets ].flatMap(
				sheet => {
					try {
						return [ ...sheet.cssRules ].map(rule => rule.cssText)
					} catch {
						return []
					}
				}
			)
				.join("\n")
		)
	} finally {
		await close()
	}
	return {
		css,
		errors,
		network,
		results: results.filter(item => !skipped.has(item.name))
	}
}