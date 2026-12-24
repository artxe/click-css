/** @import { Asserter } from "../../private.d.ts" */
export const id = "grids"
export const kind = "create"
export const group = "dev"
export const holdout = false
export const broken_target = "#posts grid-template-columns [1024]"
export const prompt = `Build a dashboard page with two card grids.

Structure: \`<div id="stats">\` holding four \`<div>\` cards, then \`<div id="posts">\` holding six \`<div>\` cards (any short text in each card).

Style:
- Both grids are CSS grids with a 16px gap and 16px padding. Every card has padding 12px, a 1px solid #e5e7eb border and border-radius 8px.
- \`#stats\` has 1 column below 1024px and 4 equal columns on a viewport 1024px wide or more.
- \`#posts\` has 1 column below 640px, 2 equal columns from 640px up to 1023px, and 4 equal columns on a viewport 1024px wide or more.`
/**
 * @param {import("playwright-core").Page} page
 * @param {Asserter} assert
 * @returns {Promise<void>}
 */
export async function checks(page, assert) {
	await page.setViewportSize({ height: 768, width: 1024 })
	for (const selector of [ "#stats", "#posts" ]) {
		await assert.style(
			selector,
			{ "column-gap": "16px", "display": "grid", "padding-left": "16px", "row-gap": "16px" }
		)
	}
	await assert.style(
		"#posts > div:first-child",
		{
			"border-top-color": "#e5e7eb",
			"border-top-left-radius": "8px",
			"border-top-style": "solid",
			"border-top-width": "1px",
			"padding-left": "12px"
		}
	)
	await tracks(assert, 1024, "#stats", 4)
	await tracks(assert, 1024, "#posts", 4)
	await page.setViewportSize({ height: 768, width: 768 })
	await tracks(assert, 768, "#stats", 1)
	await tracks(assert, 768, "#posts", 2)
	await page.setViewportSize({ height: 812, width: 375 })
	await tracks(assert, 375, "#stats", 1)
	await tracks(assert, 375, "#posts", 1)
}
/**
 * @param {Asserter} assert
 * @param {number} width
 * @param {string} selector
 * @param {number} count
 * @returns {Promise<void>}
 */
async function tracks(assert, width, selector, count) {
	await assert.check(
		`${selector} grid-template-columns [${width}]`,
		`${selector} should have ${count} equal column${count > 1 ? "s" : ""} at ${width}px`,
		tracks_in_page,
		{ count, selector }
	)
}
/**
 * @param {{ count: number, selector: string }} arg
 * @returns {{ actual: string, ok: boolean }}
 */
function tracks_in_page({ count, selector }) {
	const element = document.querySelector(selector)
	const value = element ? getComputedStyle(element).gridTemplateColumns : ""
	const widths = value.split(" ").map(parseFloat)
		.filter(width => !isNaN(width))
	const spread = Math.max(...widths) - Math.min(...widths)
	return { actual: value, ok: widths.length === count && spread < 1.5 }
}