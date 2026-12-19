/** @import { Asserter } from "../../private.d.ts" */
export let id = "gallery"
export let kind = "create"
export let group = "dev"
export let holdout = false
export let broken_target = "#grid img border-radius"
export let prompt = `Build an image gallery page.

Structure: \`<div id="banner"></div>\` followed by \`<div id="grid">\` holding six \`<img>\` elements with \`src\` /img/p1.png to /img/p6.png (and \`alt=""\`).

Style:
- \`#banner\` is 160px high and shows the image /img/banner_wide.png as its background, covering the area.
- \`#grid\` is a CSS grid with a 16px gap. It has 3 equal columns on a viewport 1024px wide or more, 2 equal columns from 640px up to 1023px, and 1 column below 640px.
- The images in the grid are square (aspect ratio 1), fill their cell width, crop with object-fit cover and have border-radius 8px.`
/**
 * @param {import("playwright-core").Page} page
 * @param {Asserter} assert
 * @returns {Promise<void>}
 */
export async function checks(page, assert) {
	await page.setViewportSize({ height: 768, width: 1024 })
	await assert.style(
		"#banner",
		{
			"background-image": { includes: "/img/banner_wide.png" },
			"height": "160px"
		}
	)
	await assert.style(
		"#grid",
		{
			"column-gap": "16px",
			"display": "grid",
			"row-gap": "16px"
		}
	)
	await assert.style(
		"#grid img",
		{
			"aspect-ratio": "1",
			"border-radius": "8px",
			"object-fit": "cover"
		}
	)
	await assert.check(
		"#grid tracks [1024]",
		"#grid should have 3 equal columns at 1024px",
		tracks_in_page,
		{ count: 3, selector: "#grid" }
	)
	await page.setViewportSize({ height: 768, width: 768 })
	await assert.check(
		"#grid tracks [768]",
		"#grid should have 2 equal columns at 768px",
		tracks_in_page,
		{ count: 2, selector: "#grid" }
	)
	await page.setViewportSize({ height: 812, width: 375 })
	await assert.check(
		"#grid tracks [375]",
		"#grid should have 1 column at 375px",
		tracks_in_page,
		{ count: 1, selector: "#grid" }
	)
}
/**
 * @param {{ count: number, selector: string }} arg
 * @returns {{ actual: string, ok: boolean }}
 */
function tracks_in_page({ count, selector }) {
	let element = document.querySelector(selector)
	let value = element ? getComputedStyle(element).gridTemplateColumns : ""
	let widths = value.split(" ").map(parseFloat)
		.filter(width => !isNaN(width))
	let spread = Math.max(...widths) - Math.min(...widths)
	return {
		actual: value,
		ok: widths.length === count && spread < 1.5
	}
}