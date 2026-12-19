/** @import { Asserter } from "../../private.d.ts" */
export let id = "form"
export let kind = "create"
export let holdout = true
export let broken_target = "#email border-top-color"
export let prompt = `Build a sign-up form page.
- A form id="form" containing two labeled fields, each a label (with for) followed by an input: label "Email" with input id="email" type="email", label "Name" with input id="name" type="text"; then a paragraph id="error" with text "Please check your input", then a button id="submit" with text "Send".
- Every label is a block, font weight 600, margin-bottom 4px.
- Every input has a border of 1px solid #d1d5db, border radius 6px, padding 8px vertical and 12px horizontal, and fills the form's width. When an input has focus its border color becomes #2563eb and it gets a 2px outline.
- #submit fills the form's width and has background #2563eb and white text.
- #error has color #dc2626 and font size 13px, and is hidden (display none) until #form has the attribute data-invalid (no script needed).`
/**
 * @param {import("playwright-core").Page} page
 * @param {Asserter} assert
 * @returns {Promise<void>}
 */
export async function checks(page, assert) {
	await assert.style(
		"label",
		{
			"display": "block",
			"font-weight": "600",
			"margin-bottom": "4px"
		}
	)
	await assert.style(
		"#email",
		{
			"border-top-color": "#d1d5db",
			"border-top-left-radius": "6px",
			"border-top-style": "solid",
			"border-top-width": "1px",
			"padding-bottom": "8px",
			"padding-left": "12px",
			"padding-right": "12px",
			"padding-top": "8px"
		}
	)
	await assert.check(
		"#email fill",
		"#email should fill the form's width",
		fills_form,
		"#email"
	)
	await assert.style("#submit", { "background-color": "#2563eb" })
	await assert.check(
		"#submit fill",
		"#submit should fill the form's width",
		fills_form,
		"#submit"
	)
	await assert.style("#error", { display: "none" })
	await page.focus("#email")
	await assert.style(
		"#email",
		{
			"border-top-color": "#2563eb",
			"outline-style": { not: "none" },
			"outline-width": "2px"
		},
		"focus"
	)
	await page.evaluate(
		() => document.querySelector("#form")?.setAttribute("data-invalid", "")
	)
	await assert.style(
		"#error",
		{
			"color": "#dc2626",
			"display": { not: "none" },
			"font-size": "13px"
		},
		"invalid"
	)
}
/**
 * @param {string} selector
 * @returns {{ actual: string, ok: boolean }}
 */
function fills_form(selector) {
	let form = /** @type {HTMLElement} */(document.querySelector("#form"))/**/
	let element = /** @type {HTMLElement} */(document.querySelector(selector))/**/
	let style = getComputedStyle(form)
	let inner = form.getBoundingClientRect().width
		- parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
		- parseFloat(style.borderLeftWidth) - parseFloat(style.borderRightWidth)
	let width = element.getBoundingClientRect().width
	return {
		actual: `${width}px of ${inner}px`,
		ok: Math.abs(width - inner) <= 1
	}
}