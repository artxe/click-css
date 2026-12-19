/** @import { Asserter } from "../../private.d.ts" */
export let id = "cq"
export let kind = "create"
export let group = "dev"
export let holdout = false
export let broken_target = "#card-a column-gap"
export let prompt = `Build a page showing the same card in two containers.

Structure: \`<div id="wide">\` holding \`<div id="card-a">\`, then \`<div id="narrow">\` holding \`<div id="card-b">\`. Each card holds an \`<img src="/img/p1.png" alt="">\` and a \`<div>\` with a short text.

Style:
- \`#wide\` is 640px wide and \`#narrow\` is 280px wide. Both are size containers (container-type inline-size), so a card responds to the width of its container, not to the viewport.
- A card is a flex column by default. When its container is at least 480px wide, the card is a flex row with a 16px gap. So on the same viewport the card in \`#wide\` is a row and the card in \`#narrow\` a column.`
/**
 * @param {import("playwright-core").Page} page
 * @param {Asserter} assert
 * @returns {Promise<void>}
 */
export async function checks(page, assert) {
	await page.setViewportSize({ height: 768, width: 1024 })
	await assert.style(
		"#wide",
		{ "container-type": "inline-size", "width": "640px" }
	)
	await assert.style(
		"#narrow",
		{ "container-type": "inline-size", "width": "280px" }
	)
	await assert.style(
		"#card-a",
		{
			"column-gap": "16px",
			"display": "flex",
			"flex-direction": "row"
		}
	)
	await assert.style(
		"#card-b",
		{ "display": "flex", "flex-direction": "column" }
	)
}