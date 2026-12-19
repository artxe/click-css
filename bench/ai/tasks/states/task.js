/** @import { Asserter } from "../../private.d.ts" */
export let id = "states"
export let kind = "create"
export let group = "base"
export let holdout = false
export let broken_target = "#primary outline-offset [focus]"
export let prompt = `Build a page showing interactive states.

Structure, in this order: \`<button id="primary">Save</button>\`, \`<button id="off" disabled>Delete</button>\` and \`<a id="link" href="#">Learn more</a>\`.

Style:
- \`#primary\`: background #2563eb, white text, border-radius 8px, padding 8px 16px. On hover its background is #1d4ed8. When it is keyboard-focused (focus-visible) it has an outline of 2px solid #2563eb with an outline offset of 2px. While pressed (active) it is transformed, scaled down to 0.95.
- \`#off\` (the disabled button): opacity 0.5 and cursor not-allowed.
- \`#link\`: no underline normally, underlined on hover.`
/**
 * @param {import("playwright-core").Page} page
 * @param {Asserter} assert
 * @returns {Promise<void>}
 */
export async function checks(page, assert) {
	await page.setViewportSize({ height: 768, width: 1024 })
	await page.mouse.move(0, 0)
	await assert.style("#primary", { "background-color": "#2563eb" })
	await assert.style("#off", { cursor: "not-allowed", opacity: "0.5" })
	await assert.style("#link", { "text-decoration-line": "none" })
	await page.keyboard.press("Tab")
	await assert.style(
		"#primary",
		{
			"outline-color": "#2563eb",
			"outline-offset": "2px",
			"outline-style": "solid",
			"outline-width": "2px"
		},
		"focus"
	)
	await page.hover("#primary")
	await assert.style("#primary", { "background-color": "#1d4ed8" }, "hover")
	await page.mouse.down()
	await assert.check(
		"#primary transformed [active]",
		"#primary should be transformed (scaled) while pressed",
		transformed_in_page,
		"#primary"
	)
	await page.mouse.up()
	await page.hover("#link")
	await assert.style(
		"#link",
		{ "text-decoration-line": "underline" },
		"hover"
	)
	await page.mouse.move(0, 0)
}
/**
 * @param {string} selector
 * @returns {{ actual: string, ok: boolean }}
 */
function transformed_in_page(selector) {
	let element = document.querySelector(selector)
	if (!element) {
		return { actual: "missing", ok: false }
	}
	let style = getComputedStyle(element)
	let values = [
		style.transform,
		style.scale,
		style.translate,
		style.rotate
	]
	return {
		actual: values.join(" | "),
		ok: values.some(value => value && value !== "none")
	}
}