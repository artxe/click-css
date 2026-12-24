/** @import { Asserter } from "../../private.d.ts" */
export const id = "card"
export const kind = "create"
export const group = "base"
export const holdout = false
export const broken_target = "#card width"
export const prompt = `Build a product card page.

Structure: a \`<div id="card">\` holding \`<h2 id="title">Wireless Mouse</h2>\`, \`<p id="price">$29.00</p>\` and \`<button id="buy">Buy now</button>\`.

Style:
- The page background is #f3f4f6, and the card sits in the exact center of the viewport, horizontally and vertically.
- \`#card\`: width 320px, white background, border-radius 12px, padding 24px, a box shadow.
- \`#title\`: font size 20px, font weight 700.
- \`#price\`: font size 16px, color #059669.
- \`#buy\`: background #2563eb, white text, border-radius 8px, padding 8px 16px. On hover its background is #1d4ed8.`
/**
 * @param {string} selector
 * @returns {{ actual: string, ok: boolean }}
 */
function center_in_page(selector) {
	const rect = document.querySelector(selector)?.getBoundingClientRect()
	if (!rect) {
		return { actual: "missing", ok: false }
	}
	const dx = rect.left + rect.width / 2 - innerWidth / 2
	const dy = rect.top + rect.height / 2 - innerHeight / 2
	return {
		actual: `off by ${dx.toFixed(1)}, ${dy.toFixed(1)}`,
		ok: Math.abs(dx) <= 2 && Math.abs(dy) <= 2
	}
}
/**
 * @param {import("playwright-core").Page} page
 * @param {Asserter} assert
 * @returns {Promise<void>}
 */
export async function checks(page, assert) {
	await page.setViewportSize({ height: 768, width: 1024 })
	await assert.style("body", { "background-color": "#f3f4f6" })
	await assert.check(
		"#card centered",
		"#card should be centered horizontally and vertically in the viewport (within 2px)",
		center_in_page,
		"#card"
	)
	await assert.style(
		"#card",
		{
			"background-color": "#ffffff",
			"border-radius": "12px",
			"box-shadow": { not: "none" },
			"padding": "24px",
			"width": "320px"
		}
	)
	await assert.style("#title", { "font-size": "20px", "font-weight": "700" })
	await assert.style("#price", { "color": "#059669", "font-size": "16px" })
	await assert.style(
		"#buy",
		{
			"background-color": "#2563eb",
			"border-radius": "8px",
			"color": "#ffffff",
			"padding": "8px 16px"
		}
	)
	await page.hover("#buy")
	await assert.style("#buy", { "background-color": "#1d4ed8" }, "hover")
	await page.mouse.move(0, 0)
}