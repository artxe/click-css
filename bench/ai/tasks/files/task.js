/** @import { Asserter } from "../../private.d.ts" */
export const id = "files"
export const kind = "create"
export const group = "dev"
export const holdout = false
export const broken_target = "#files a background-repeat"
export const prompt = `Build a shared files list.

Structure: \`<ul id="files">\` holding three \`<li>\`, each with an \`<a>\`: "Annual report" linking to /docs/annual_report.pdf, "Q3 summary" linking to /docs/q3_summary.pdf and "Notes" linking to /docs/notes.txt.

Style (no extra elements or text in the HTML for these):
- The list shows the heading text "Shared files_2026" (with the underscore) before its items, created with the \`::before\` pseudo-element of \`#files\`.
- Links to a PDF file (href ending in .pdf) show the image /img/icon_pdf.png?v=2 as a background: not repeated, 16px wide, at the left, vertically centered, with 22px of padding on the left. After their text they show " (PDF)" (a space, then (PDF)), created with the \`::after\` pseudo-element.
- The link to the .txt file has neither.`
/**
 * @param {import("playwright-core").Page} page
 * @param {Asserter} assert
 * @returns {Promise<void>}
 */
export async function checks(page, assert) {
	await page.setViewportSize({ height: 768, width: 1024 })
	await assert.style(
		"#files a",
		{
			"background-image": { includes: "/img/icon_pdf.png?v=2" },
			"background-position": "left center",
			"background-repeat": "no-repeat",
			"background-size": { includes: "16px" },
			"padding-left": "22px"
		}
	)
	await assert.style("#files li:last-child a", { "background-image": "none", "padding-left": "0px" })
	await content(assert, "#files", "::before", "\"Shared files_2026\"")
	await content(assert, "#files a", "::after", "\" (PDF)\"")
	await assert.check(
		"#files li:last-child a::after content",
		"the .txt link should have no ::after text",
		() => {
			const link = document.querySelector("#files li:last-child a")
			const value = link ? getComputedStyle(link, "::after").content : ""
			return { actual: value, ok: value === "none" || value === "normal" }
		},
		undefined
	)
}
/**
 * @param {Asserter} assert
 * @param {string} selector
 * @param {string} pseudo
 * @param {string} expected
 * @returns {Promise<void>}
 */
async function content(assert, selector, pseudo, expected) {
	await assert.check(
		`${selector}${pseudo} content`,
		`${selector}${pseudo} content should be ${expected}`,
		arg => {
			const element = document.querySelector(arg.selector)
			const value = element ? getComputedStyle(element, arg.pseudo).content : ""
			return { actual: value, ok: value === arg.expected }
		},
		{ expected, pseudo, selector }
	)
}