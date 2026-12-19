/** @import { Asserter } from "../../private.d.ts" */
export let id = "theme"
export let kind = "create"
export let group = "dev"
export let holdout = false
export let broken_target = "body color [dark]"
export let prompt = `Build a page with a light and a dark theme that follows the operating system color scheme.
- The page body defines the custom properties --bg, --fg and --accent, and uses --bg as its background color and --fg as its text color.
- Light: --bg #ffffff, --fg #111827, --accent #2563eb.
- Dark (prefers-color-scheme: dark): --bg #111827, --fg #f9fafb, --accent #60a5fa.
- Inside the body put one button with id="cta", text "Get started", background color from --accent, white text, padding 8px 16px and border radius 8px.`
/**
 * @param {import("playwright-core").Page} page
 * @param {Asserter} assert
 * @returns {Promise<void>}
 */
export async function checks(page, assert) {
	await assert.style(
		"body",
		{
			"--accent": "#2563eb",
			"--bg": "#ffffff",
			"--fg": "#111827"
		}
	)
	await assert.style(
		"body",
		{ "background-color": "#ffffff", "color": "#111827" }
	)
	await assert.style("#cta", { "background-color": "#2563eb" })
	await page.emulateMedia({ colorScheme: "dark" })
	await assert.style(
		"body",
		{
			"--accent": "#60a5fa",
			"--bg": "#111827",
			"--fg": "#f9fafb"
		},
		"dark"
	)
	await assert.style(
		"body",
		{ "background-color": "#111827", "color": "#f9fafb" },
		"dark"
	)
	await assert.style("#cta", { "background-color": "#60a5fa" }, "dark")
}