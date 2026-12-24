/** @import { Asserter } from "../../private.d.ts" */
export const id = "shrink"
export const kind = "create"
export const group = "dev"
export const holdout = false
export const broken_target = "#name text-overflow"
export const prompt = `Build a mobile product page with no margin around the page.

Structure: \`<div id="bar">\` holding \`<span id="name">\` with the text "Ultra Wide Curved Gaming Monitor 49 inch Limited Edition Matte Black With Stand" and \`<span id="price">\` with the text "$1,299.00"; then \`<div id="cards">\` holding three \`<div>\` cards with the text "Card 1", "Card 2" and "Card 3".

Style:
- \`#bar\` is a flex row with a 12px gap and fills the page width. The name stays on one line, is cut off with an ellipsis when it does not fit, and takes all the width the price leaves. The price keeps its full width.
- \`#cards\` is a flex row with a 12px gap. Each card is 300px wide when the page is wide enough (a 1024px viewport). On a narrow screen such as a 375px phone the three cards shrink equally to fit the row, and the row never scrolls horizontally.`
/**
 * @param {import("playwright-core").Page} page
 * @param {Asserter} assert
 * @returns {Promise<void>}
 */
export async function checks(page, assert) {
	await page.setViewportSize({ height: 768, width: 1024 })
	await assert.style("#bar", { "column-gap": "12px", "display": "flex" })
	await assert.style("#cards", { "column-gap": "12px", "display": "flex" })
	await assert.style("#cards > div", { width: "300px" })
	await page.setViewportSize({ height: 812, width: 375 })
	await assert.check(
		"#cards scrollWidth [375]",
		"#cards should not scroll horizontally at 375px",
		() => {
			const cards = document.querySelector("#cards")
			return {
				actual: `${cards?.scrollWidth} of ${cards?.clientWidth}`,
				ok: Boolean(cards) && (cards?.scrollWidth ?? 0) <= (cards?.clientWidth ?? 0)
			}
		},
		undefined
	)
	await assert.check(
		"#cards > div width [375]",
		"the three cards should be equally wide and narrower than 300px at 375px",
		() => {
			const widths = [ ...document.querySelectorAll("#cards > div") ]
				.map(card => card.getBoundingClientRect().width)
			return {
				actual: widths.join(" "),
				ok: widths.length === 3
					&& Math.max(...widths) < 299
					&& Math.max(...widths) - Math.min(...widths) < 1
			}
		},
		undefined
	)
	await assert.check(
		"#name right edge [375]",
		"#name should end before #price starts at 375px",
		() => {
			const name = document.querySelector("#name")?.getBoundingClientRect()
			const price = document.querySelector("#price")?.getBoundingClientRect()
			return {
				actual: `${name?.right} and ${price?.left}`,
				ok: Boolean(name && price) && (name?.right ?? 0) <= (price?.left ?? 0) + 0.5
			}
		},
		undefined
	)
	await assert.check(
		"#name scrollWidth [375]",
		"#name should be cut off (its text wider than its box) at 375px",
		() => {
			const name = document.querySelector("#name")
			return {
				actual: `${name?.scrollWidth} of ${name?.clientWidth}`,
				ok: (name?.scrollWidth ?? 0) > (name?.clientWidth ?? 0)
			}
		},
		undefined
	)
	await assert.style("#name", { "text-overflow": "ellipsis" })
}