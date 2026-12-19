import {
	assert_all,
	checks as docs_checks
} from "../docs/task.js"
/** @import { Asserter } from "../../private.d.ts" */
export let id = "docs-note"
export let kind = "edit"
export let seed_of = "docs"
export let group = "large"
export let holdout = false
export let broken_target = "#s8 > .note background-color"
export let prompt = `Restyle the note of the Migration section (#s8) only:
- a left border of 4px solid #d97706;
- a background of #fffbeb;
- text color #78350f.

The other notes and everything else on the page stay as they are.`
/**
 * @param {import("playwright-core").Page} page
 * @param {Asserter} assert
 * @returns {Promise<void>}
 */
export async function checks(page, assert) {
	assert.skip(
		"#s8 .note background-color",
		"#s8 .note border-left-color"
	)
	await docs_checks(page, assert)
	await assert.style(
		"#s8 > .note",
		{
			"background-color": "#fffbeb",
			"border-left-color": "#d97706",
			"border-left-width": "4px",
			"color": "#78350f"
		}
	)
	await assert_all(
		assert,
		"#s1 .note, #s3 .note, #s5 .note",
		3,
		{ "border-left-color": "#2563eb" }
	)
}