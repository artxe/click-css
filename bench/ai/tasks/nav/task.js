/** @import { Asserter } from "../../private.d.ts" */
export let id = "nav"
export let kind = "create"
export let group = "base"
export let holdout = false
export let broken_target = "#links column-gap [1024]"
export let prompt = `Build a site header.

Structure: \`<header id="top">\` holding \`<a id="logo" href="#">Acme</a>\` and \`<nav id="links">\` with three links \`<a href="#">\` reading Home, Docs and Pricing.

Style:
- \`#top\` is 64px high; it lays out its children with flexbox, the logo at the left and the links at the right, vertically centered.
- \`#links\` is a row with a 24px gap between the links on a wide viewport (1024px). Below 640px viewport width it becomes a column instead.
- The links in \`#links\` have color #374151 and font size 15px; on hover their color is #111827.`
/**
 * @param {import("playwright-core").Page} page
 * @param {Asserter} assert
 * @returns {Promise<void>}
 */
export async function checks(page, assert) {
	await page.setViewportSize({ height: 768, width: 1024 })
	await assert.style(
		"header#top",
		{
			"align-items": "center",
			"display": "flex",
			"height": "64px",
			"justify-content": "space-between"
		}
	)
	await assert.style(
		"#links",
		{
			"column-gap": "24px",
			"display": "flex",
			"flex-direction": "row"
		},
		"1024"
	)
	await assert.style(
		"#links a",
		{ "color": "#374151", "font-size": "15px" }
	)
	await page.hover("#links a")
	await assert.style("#links a", { color: "#111827" }, "hover")
	await page.mouse.move(0, 0)
	await page.setViewportSize({ height: 812, width: 375 })
	await assert.style("#links", { "flex-direction": "column" }, "375")
}