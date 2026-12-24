import { assert_all, checks as docs_checks } from "../docs/task.js"
/** @import { Asserter } from "../../private.d.ts" */
export const id = "docs-row"
export const kind = "edit"
export const seed_of = "docs"
export const group = "large"
export const holdout = false
export const broken_target = "#api tbody tr:nth-child(17) td:last-child font-weight"
export const prompt = `In the option table #api, highlight the row of the option backoff.max (the 17th body row) only:
- a background of #fef9c3;
- every cell of that row in font weight 600.

The other rows and everything else on the page stay as they are.`
/**
 * @param {import("playwright-core").Page} page
 * @param {Asserter} assert
 * @returns {Promise<void>}
 */
export async function checks(page, assert) {
	await docs_checks(page, assert)
	await assert.style("#api tbody tr:nth-child(17)", { "background-color": "#fef9c3" })
	await assert.style("#api tbody tr:nth-child(17) td:last-child", { "font-weight": "600" })
	await assert_all(assert, "#api tbody tr:not(:nth-child(17)) td", 92, { "font-weight": "400" })
}