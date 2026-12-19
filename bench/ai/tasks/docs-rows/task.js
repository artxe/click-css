import {
	assert_all,
	checks as docs_checks
} from "../docs/task.js"
/** @import { Asserter } from "../../private.d.ts" */
export let id = "docs-rows"
export let kind = "edit"
export let seed_of = "docs"
export let group = "large"
export let holdout = false
export let broken_target = "#api tbody td padding-left [all]"
export let prompt = `Restyle the body cells of the option table #api (all 96 of them):
- a padding of 12px 16px on every body cell;
- the description cells (the 4th column) in color #4b5563.

The header cells and everything else on the page stay as they are.`
/**
 * @param {import("playwright-core").Page} page
 * @param {Asserter} assert
 * @returns {Promise<void>}
 */
export async function checks(page, assert) {
	assert.skip(
		"#api tbody tr:nth-child(17) td padding-left",
		"#api tbody tr:nth-child(17) td padding-top"
	)
	await docs_checks(page, assert)
	await assert_all(
		assert,
		"#api tbody td",
		96,
		{ "padding-left": "16px", "padding-top": "12px" }
	)
	await assert_all(
		assert,
		"#api tbody td:nth-child(4)",
		24,
		{ color: "#4b5563" }
	)
	await assert.style(
		"#api th",
		{ "padding-left": "12px", "padding-top": "8px" }
	)
}