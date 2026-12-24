/** @import { Asserter } from "../../private.d.ts" */
export const id = "layout"
export const kind = "create"
export const holdout = true
export const broken_target = "#head height"
export const prompt = `Build an app layout page, scrolled by the page itself.
- A div id="app" containing two children side by side: an aside id="side" (text "Menu") and a div id="main". #main contains a header id="head" (text "Title") followed by at least 40 paragraphs of text, so the page is much taller than the viewport.
- #side is 240px wide and keeps that width; #main fills the rest of the width.
- Below 640px viewport width #side is hidden (display none).
- #head is sticky at the top (position sticky, top 0), 56px high, with a white background, and stays at the top of the viewport while the page scrolls.`
/**
 * @param {import("playwright-core").Page} page
 * @param {Asserter} assert
 * @returns {Promise<void>}
 */
export async function checks(page, assert) {
	await assert.style("#side", { display: "block", width: "240px" })
	await assert.check("#main fill", "#main should fill the width beside #side", main_fills, "#main")
	await assert.style("#head", { height: "56px", position: "sticky", top: "0px" })
	await page.mouse.move(600, 400)
	await page.mouse.wheel(0, 500)
	await assert.check(
		"#head stuck",
		"the page should scroll and #head stay at the top of the viewport",
		sticks_at_top,
		"#head"
	)
	await page.setViewportSize({ height: 667, width: 375 })
	await assert.style("#side", { display: "none" }, "narrow")
}
/**
 * @param {string} selector
 * @returns {{ actual: string, ok: boolean }}
 */
function main_fills(selector) {
	const rect = document.querySelector(selector)?.getBoundingClientRect()
	if (!rect) {
		return { actual: "missing", ok: false }
	}
	const expected = document.documentElement.clientWidth - 240
	return {
		actual: `${rect.width}px, expected ${expected}px`,
		ok: Math.abs(rect.width - expected) <= 1
	}
}
/**
 * @param {string} selector
 * @returns {{ actual: string, ok: boolean }}
 */
function sticks_at_top(selector) {
	const main = document.querySelector("#main")
	const scrolled = scrollY > 0 || (main?.scrollTop ?? 0) > 0
	const top = document.querySelector(selector)?.getBoundingClientRect().top
	return {
		actual: `scrolled ${scrolled}, top ${top}`,
		ok: scrolled && top !== undefined && Math.abs(top) <= 0.5
	}
}