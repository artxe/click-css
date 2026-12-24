import { assert_all, checks as docs_checks } from "../docs/task.js"
/** @import { Asserter } from "../../private.d.ts" */
export const id = "docs-cards"
export const kind = "edit"
export const seed_of = "docs"
export const group = "large"
export const holdout = false
export const broken_target = "#cards .card border-radius [all]"
export const prompt = `Restyle every example card in #cards (all twelve of them):
- a corner radius of 12px and a padding of 20px on every card;
- the card title (its h3) in color #1d4ed8.

Everything else on the page stays as it is.`
/**
 * @param {import("playwright-core").Page} page
 * @param {Asserter} assert
 * @returns {Promise<void>}
 */
export async function checks(page, assert) {
	assert.skip(
		"#cards .card:nth-child(7) border-radius",
		"#cards .card:nth-child(7) padding",
		"#cards .card:nth-child(7) h3 color"
	)
	await docs_checks(page, assert)
	await assert_all(assert, "#cards .card", 12, { "border-radius": "12px", "padding": "20px" })
	await assert_all(assert, "#cards .card h3", 12, { color: "#1d4ed8" })
}