/** @import { Asserter } from "../../private.d.ts" */
export let id = "article"
export let kind = "create"
export let group = "dev"
export let holdout = false
export let broken_target = "#steps list-style-type"
export let prompt = `Build a blog post page.

Structure: \`<article id="post">\` holding, in this order: \`<h1 id="title">\`, a \`<p>\` that contains an \`<a href="#">\` link, an \`<h2>\`, a \`<ul id="points">\` of three \`<li>\`, a second \`<h2>\`, an \`<ol id="steps">\` of three \`<li>\`, a \`<p>\`, and \`<button id="more">\` with the text "Read more". Any short text; the last \`<p>\` is "That is all." with the word "all" in \`<em id="stress">\`.

Style, as a reader would expect it to look:
- The title is large (32px) and bold, with 16px of space below it. Each \`h2\` is 24px and bold.
- Paragraphs have 12px of space below them.
- \`#points\` is a bulleted list and \`#steps\` a numbered list (1. 2. 3.); both are indented 24px on the left.
- Links are blue (#2563eb) and underlined.
- The button has a visible 1px solid #d1d5db border, rounded corners of 6px, padding 6px 12px, a white (#ffffff) background and 14px text.`
/**
 * @param {import("playwright-core").Page} page
 * @param {Asserter} assert
 * @returns {Promise<void>}
 */
export async function checks(page, assert) {
	await page.setViewportSize({ height: 768, width: 1024 })
	await assert.style(
		"#title",
		{
			"font-size": "32px",
			"font-weight": "700",
			"margin-bottom": "16px"
		}
	)
	for (let selector of [ "#post h2", "#post h2:nth-of-type(2)" ]) {
		await assert.style(
			selector,
			{ "font-size": "24px", "font-weight": "700" }
		)
	}
	await assert.style("#post p", { "margin-bottom": "12px" })
	await assert.style(
		"#points",
		{ "list-style-type": "disc", "padding-left": "24px" }
	)
	await assert.style(
		"#steps",
		{ "list-style-type": "decimal", "padding-left": "24px" }
	)
	await assert.style("#stress", { "font-style": "italic" })
	await assert.style(
		"#post p a",
		{
			"color": "#2563eb",
			"text-decoration-line": "underline"
		}
	)
	await assert.style(
		"#more",
		{
			"background-color": "#ffffff",
			"border-top-color": "#d1d5db",
			"border-top-left-radius": "6px",
			"border-top-style": "solid",
			"border-top-width": "1px",
			"font-size": "14px",
			"padding-left": "12px",
			"padding-top": "6px"
		}
	)
}