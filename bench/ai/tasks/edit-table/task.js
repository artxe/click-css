import { checks as table_checks } from "../table/task.js"
/** @import { Asserter } from "../../private.d.ts" */
export const id = "edit-table"
export const kind = "edit"
export const seed_of = "table"
export const holdout = true
export const broken_target = "td.num text-align"
export const prompt = `Change the page so the table scrolls sideways on narrow screens.
- Wrap the table #data in a new div id="wrap" that scrolls horizontally (overflow-x auto).
- The table gets a minimum width of 640px.
- Give the cells of the "Score" column (the third cell of every body row) the class "num" and align their text to the right.
- Everything the page already does stays as it is.`
/**
 * @param {import("playwright-core").Page} page
 * @param {Asserter} assert
 * @returns {Promise<void>}
 */
export async function checks(page, assert) {
	await table_checks(page, assert)
	await page.setViewportSize({ height: 667, width: 375 })
	await assert.style("#wrap", { "overflow-x": "auto" })
	await assert.style("#data", { "min-width": "640px" })
	await assert.style("td.num", { "text-align": "right" })
}