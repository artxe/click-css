import { checks as nav_checks } from "../nav/task.js"
/** @import { Asserter } from "../../private.d.ts" */
export let id = "edit-nav"
export let kind = "edit"
export let seed_of = "nav"
export let group = "dev"
export let holdout = false
export let broken_target = "#links column-gap [edit]"
export let prompt = `Change the header page:
- Mark the Docs link as the current page with \`aria-current="page"\`. A link with \`aria-current="page"\` has color #2563eb and a 2px solid bottom border.
- On a wide viewport (1024px) the gap between the links in \`#links\` becomes 32px.

Everything else on the page stays as it is.`
/**
 * @param {import("playwright-core").Page} page
 * @param {Asserter} assert
 * @returns {Promise<void>}
 */
export async function checks(page, assert) {
	assert.skip("#links column-gap [1024]")
	await nav_checks(page, assert)
	await page.setViewportSize({ height: 768, width: 1024 })
	await assert.style("#links", { "column-gap": "32px" }, "edit")
	await assert.style(
		"#links a[aria-current=\"page\"]",
		{
			"border-bottom-style": "solid",
			"border-bottom-width": "2px",
			"color": "#2563eb"
		},
		"edit"
	)
}