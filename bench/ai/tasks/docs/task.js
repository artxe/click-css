/** @import { Asserter } from "../../private.d.ts" */
export let id = "docs"
export let kind = "create"
export let group = "large"
export let holdout = false
export let broken_target = "#s8 > h2 font-weight"
export let prompt = "Build the documentation page of a task queue library: a top bar, a sidebar menu, ten sections with prose, notes and code, an option table and a grid of example cards."
/**
 * @param {Asserter} assert
 * @param {string} selector
 * @param {number} count
 * @param {Record<string, string>} expected
 * @returns {Promise<void>}
 */
export async function assert_all(assert, selector, count, expected) {
	for (let [ property, value ] of Object.entries(expected)) {
		await assert.check(
			`${selector} ${property} [all]`,
			`all ${count} ${selector} should have ${property} ${value}`,
			arg => {
				let probe = document.createElement("div")
				probe.style.cssText = "position:absolute;visibility:hidden;border-style:solid"
				probe.style.setProperty(arg.property, arg.value)
				document.body.append(probe)
				let want = getComputedStyle(probe).getPropertyValue(arg.property)
					.trim()
				probe.remove()
				let elements = [ ...document.querySelectorAll(arg.selector) ]
				let values = elements.map(
					element => getComputedStyle(element).getPropertyValue(arg.property)
						.trim()
				)
				let bad = values.findIndex(item => item !== want)
				return {
					actual: elements.length === arg.count
						? bad === -1
							? want
							: `#${bad + 1} is ${values[bad]}`
						: `${elements.length} found`,
					ok: elements.length === arg.count && bad === -1
				}
			},
			{ count, property, selector, value }
		)
	}
}
/**
 * @param {Asserter} assert
 * @param {string} selector
 * @param {number} count
 * @returns {Promise<void>}
 */
async function assert_count(assert, selector, count) {
	await assert.check(
		`${selector} count`,
		`the page should hold ${count} ${selector}`,
		arg => {
			let found = document.querySelectorAll(arg.selector).length
			return { actual: String(found), ok: found === arg.count }
		},
		{ count, selector }
	)
}
/**
 * @param {import("playwright-core").Page} page
 * @param {Asserter} assert
 * @returns {Promise<void>}
 */
export async function checks(page, assert) {
	await page.setViewportSize({ height: 800, width: 1280 })
	await assert_count(assert, "#main section", 10)
	await assert_count(assert, "#main pre", 8)
	await assert_count(assert, "#main .note", 4)
	await assert_count(assert, "#api tbody tr", 24)
	await assert_count(assert, "#cards .card", 12)
	await assert.style(
		"#top",
		{
			"background-color": "#111827",
			"color": "#ffffff",
			"display": "flex",
			"padding-left": "24px",
			"padding-top": "12px"
		}
	)
	await assert.style("#layout", { display: "grid" })
	await assert.check(
		"#side width",
		"#side should be 240px wide",
		selector => {
			let width = document.querySelector(selector)?.getBoundingClientRect().width ?? 0
			return { actual: `${width}px`, ok: Math.abs(width - 240) <= 1 }
		},
		"#side"
	)
	await assert.style(
		"#side a[aria-current]",
		{
			"background-color": "#eff6ff",
			"color": "#2563eb",
			"font-weight": "600"
		}
	)
	await assert.style(
		"#s8 > h2",
		{ "font-size": "24px", "font-weight": "700" }
	)
	await assert.style(
		"#s7 > p",
		{
			"color": "#374151",
			"font-size": "16px",
			"line-height": "1.7"
		}
	)
	await assert.style(
		"#s7 pre",
		{
			"background-color": "#0f172a",
			"border-radius": "8px",
			"color": "#e2e8f0",
			"font-size": "13px",
			"padding": "16px"
		}
	)
	await assert.style(
		"#s8 .note",
		{
			"background-color": "#eff6ff",
			"border-left-color": "#2563eb",
			"border-left-style": "solid",
			"border-left-width": "4px",
			"padding-left": "16px"
		}
	)
	await assert.style(
		"#api th",
		{
			"background-color": "#f9fafb",
			"font-weight": "600",
			"text-align": "left"
		}
	)
	await assert.style(
		"#api tbody tr:nth-child(17) td",
		{
			"border-bottom-color": "#e5e7eb",
			"border-bottom-width": "1px",
			"padding-left": "12px",
			"padding-top": "8px"
		}
	)
	await assert.style(
		"#api tbody tr:nth-child(17) td:first-child",
		{ color: "#1d4ed8" }
	)
	await assert.style(
		"#cards .card:nth-child(7)",
		{
			"background-color": "#ffffff",
			"border-radius": "8px",
			"border-top-color": "#e5e7eb",
			"border-top-width": "1px",
			"padding": "16px"
		}
	)
	await assert.style(
		"#cards .card:nth-child(7) h3",
		{
			"color": "#111827",
			"font-size": "16px",
			"font-weight": "600"
		}
	)
	await assert.style(
		"#cards .card:nth-child(7) p",
		{ "color": "#6b7280", "font-size": "14px" }
	)
	await assert.check(
		"#cards columns",
		"#cards should lay its cards out in three columns",
		() => {
			let tops = [ ...document.querySelectorAll("#cards .card") ].slice(0, 4)
				.map(
					card => Math.round(card.getBoundingClientRect().top)
				)
			return {
				actual: tops.join(","),
				ok: tops.length === 4 && tops[0] === tops[1] && tops[1] === tops[2] && (tops[3] ?? 0) > (tops[0] ?? 0)
			}
		},
		undefined
	)
	await assert.style(
		"#foot",
		{ "border-top-width": "1px", "text-align": "center" }
	)
}