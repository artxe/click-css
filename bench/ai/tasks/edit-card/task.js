import { checks as card_checks } from "../card/task.js"
/** @import { Asserter } from "../../private.d.ts" */
export const id = "edit-card"
export const kind = "edit"
export const seed_of = "card"
export const group = "base"
export const holdout = false
export const broken_target = "#badge background-color"
export const prompt = `Change the card page:
- Add \`<span id="badge">Sale</span>\` as the first child of \`#card\`. It sits in the top right corner of the card, 12px from the top edge and 12px from the right edge (positioned against the card), with background #dc2626, white text, font size 12px, a pill shape (border-radius 9999px) and a little horizontal padding.
- Change the color of \`#price\` to #dc2626.

Everything else on the page stays as it is.`
/**
 * @param {import("playwright-core").Page} page
 * @param {Asserter} assert
 * @returns {Promise<void>}
 */
export async function checks(page, assert) {
	assert.skip("#price color")
	await card_checks(page, assert)
	await assert.style("#price", { color: "#dc2626" }, "edit")
	await assert.style(
		"#badge",
		{
			"background-color": "#dc2626",
			"border-radius": "9999px",
			"color": "#ffffff",
			"font-size": "12px",
			"position": "absolute",
			"right": "12px",
			"top": "12px"
		}
	)
	await assert.check(
		"#badge corner",
		"#badge should sit 12px from the top and right edges of #card",
		corner_in_page,
		"#badge"
	)
}
/**
 * @param {string} selector
 * @returns {{ actual: string, ok: boolean }}
 */
function corner_in_page(selector) {
	const badge = document.querySelector(selector)?.getBoundingClientRect()
	const card = document.querySelector("#card")?.getBoundingClientRect()
	if (!badge || !card) {
		return { actual: "missing", ok: false }
	}
	const dx = card.right - badge.right - 12
	const dy = badge.top - card.top - 12
	return {
		actual: `off by ${dx.toFixed(1)}, ${dy.toFixed(1)}`,
		ok: Math.abs(dx) <= 1.5 && Math.abs(dy) <= 1.5
	}
}