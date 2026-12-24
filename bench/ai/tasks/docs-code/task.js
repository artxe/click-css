import { assert_all, checks as docs_checks } from "../docs/task.js"
/** @import { Asserter } from "../../private.d.ts" */
export const id = "docs-code"
export const kind = "edit"
export const seed_of = "docs"
export const group = "large"
export const holdout = false
export const broken_target = "#main pre border-radius [all]"
export const prompt = `Restyle every code block (all eight pre elements) of the page:
- a font size of 14px;
- a corner radius of 4px;
- a border of 1px solid #334155.

Everything else on the page stays as it is.`
/**
 * @param {import("playwright-core").Page} page
 * @param {Asserter} assert
 * @returns {Promise<void>}
 */
export async function checks(page, assert) {
	assert.skip("#s7 pre border-radius", "#s7 pre font-size")
	await docs_checks(page, assert)
	await assert_all(
		assert,
		"#main pre",
		8,
		{
			"border-radius": "4px",
			"border-top-color": "#334155",
			"border-top-width": "1px",
			"font-size": "14px"
		}
	)
}