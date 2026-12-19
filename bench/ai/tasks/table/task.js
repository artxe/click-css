/** @import { Asserter } from "../../private.d.ts" */
export let id = "table"
export let kind = "create"
export let group = "base"
export let holdout = false
export let broken_target = "#data th font-weight"
export let prompt = `Build a page with a data table.
- A table id="data" with a thead row holding th cells "Name", "Role" and "Score", and a tbody of four rows of td cells (three cells each, any text).
- Header cells: text aligned left, font weight 600, background #f9fafb.
- Every cell td: padding 12px vertical and 16px horizontal.
- Every row tr (header and body) has a bottom border of 1px solid #e5e7eb (collapse the table borders).
- Even body rows (2nd and 4th) have background #f9fafb. The row under the mouse pointer has background #eff6ff, also when it is an even row.`
/**
 * @param {import("playwright-core").Page} page
 * @param {Asserter} assert
 * @returns {Promise<void>}
 */
export async function checks(page, assert) {
	await assert.style(
		"#data th",
		{
			"background-color": "#f9fafb",
			"font-weight": "600",
			"text-align": "left"
		}
	)
	await assert.style(
		"#data td",
		{
			"padding-bottom": "12px",
			"padding-left": "16px",
			"padding-right": "16px",
			"padding-top": "12px"
		}
	)
	let border = {
		"border-bottom-color": "#e5e7eb",
		"border-bottom-style": "solid",
		"border-bottom-width": "1px"
	}
	await assert.style("#data thead tr", border)
	await assert.style("#data tbody tr:first-child", border)
	await assert.style(
		"#data tbody tr:nth-child(2)",
		{ "background-color": "#f9fafb" }
	)
	await assert.style(
		"#data tbody tr:nth-child(4)",
		{ "background-color": "#f9fafb" }
	)
	await assert.style(
		"#data tbody tr:nth-child(3)",
		{ "background-color": { not: "#f9fafb" } }
	)
	await page.hover("#data tbody tr:nth-child(1)")
	await assert.style(
		"#data tbody tr:nth-child(1)",
		{ "background-color": "#eff6ff" },
		"hover"
	)
	await page.hover("#data tbody tr:nth-child(2)")
	await assert.style(
		"#data tbody tr:nth-child(2)",
		{ "background-color": "#eff6ff" },
		"hover"
	)
}