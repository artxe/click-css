/** @import { Asserter } from "../../private.d.ts" */
export const id = "modal"
export const kind = "create"
export const group = "base"
export const holdout = false
export const broken_target = "#dialog border-radius"
export const prompt = `Build a page with a modal dialog.
- A button id="open" with text "Open", and an element id="overlay" containing an element id="dialog" with a heading, a paragraph and a button id="close" with text "Close".
- The page's own inline script makes #open add the attribute data-open to #overlay and #close remove it.
- #overlay is hidden (display none) until it has data-open. When open it is position fixed, covers the whole viewport (top, right, bottom, left 0), has background rgba(0, 0, 0, 0.5) and z-index 50, and centers #dialog horizontally and vertically with flex.
- #dialog has white background, padding 24px, border radius 12px and width 480px, but never wider than 90vw.`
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
	await assert.style("#overlay", { display: "none" })
	await page.click("#open")
	await assert.style(
		"#overlay",
		{
			"align-items": "center",
			"background-color": "rgba(0, 0, 0, 0.5)",
			"bottom": "0px",
			"display": "flex",
			"justify-content": "center",
			"left": "0px",
			"position": "fixed",
			"right": "0px",
			"top": "0px",
			"z-index": "50"
		},
		"open"
	)
	await assert.style("#dialog", { "border-radius": "12px", "width": "480px" })
	await assert.check(
		"#dialog centered",
		"#dialog should be centered in the viewport (within 2px)",
		center_in_page,
		"#dialog"
	)
	await page.setViewportSize({ height: 667, width: 375 })
	await assert.check(
		"#dialog max width",
		"#dialog should be at most 90vw wide at 375px",
		within_90vw,
		"#dialog"
	)
	await page.click("#close")
	await assert.style("#overlay", { display: "none" }, "closed")
}
/**
 * @param {string} selector
 * @returns {{ actual: string, ok: boolean }}
 */
function within_90vw(selector) {
	const rect = document.querySelector(selector)?.getBoundingClientRect()
	if (!rect) {
		return { actual: "missing", ok: false }
	}
	return {
		actual: `${rect.width}px of ${innerWidth}px`,
		ok: rect.width <= innerWidth * 0.9 + 0.5
	}
}