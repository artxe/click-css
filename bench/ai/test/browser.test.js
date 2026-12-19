import { check_page, launch } from "../check/browser.js"
import { check_compliance } from "../check/compliance.js"
import {
	afterAll,
	beforeAll,
	describe,
	expect,
	test
} from "vitest"
/** @type {import("playwright-core").Browser} */
let browser
beforeAll(
	async () => {
		browser = await launch()
	}
)
afterAll(
	async () => {
		await browser.close()
	}
)
let assertions = [
	{
		equals: "rgb(255, 0, 0)",
		property: "color",
		selector: "#a"
	}
]
let pages = {
	click: "<!doctype html><head><script src=\"/min.js\"></script></head><body><p id=\"a\" class=\"color:red\">x</p></body>",
	plain: "<!doctype html><head><style>#a{color:red}</style></head><body><p id=\"a\">x</p></body>",
	tailwind: "<!doctype html><head><script src=\"https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4\"></script></head><body><p id=\"a\" class=\"text-[red]\">x</p></body>"
}
describe(
	"compliance",
	() => {
		test(
			"a missing script tag fails",
			() => {
				expect(
					check_compliance("click", "<p class=\"color:red\"></p>")
				).toHaveLength(1)
				expect(
					check_compliance("tailwind", "<p class=\"text-red-500\"></p>")
				).toHaveLength(1)
			}
		)
		test(
			"click page with a style attribute or element fails",
			() => {
				let html = "<head><script src=\"/min.js\"></script><style>p{}</style></head><p style=\"color:red\"></p>"
				expect(check_compliance("click", html)).toHaveLength(2)
			}
		)
		test(
			"plain refuses external scripts and stylesheets but allows inline scripts",
			() => {
				expect(
					check_compliance(
						"plain",
						"<style></style><script>let style=1</script>"
					)
				).toEqual([])
				expect(
					check_compliance(
						"plain",
						"<script src=\"a.js\"></script><link rel=\"stylesheet\" href=\"a.css\">"
					)
				).toHaveLength(2)
			}
		)
		test(
			"tailwind allows only a text/tailwindcss style block",
			() => {
				let script = "<script src=\"https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4\"></script>"
				expect(
					check_compliance(
						"tailwind",
						`${script}<style type="text/tailwindcss">@theme{}</style>`
					)
				).toEqual([])
				expect(
					check_compliance("tailwind", `${script}<style>p{}</style>`)
				).toHaveLength(1)
			}
		)
	}
)
describe(
	"offline check",
	() => {
		for (let [ arm, html ] of Object.entries(pages)) {
			test(
				`${arm} page gets its computed style`,
				async () => {
					let result = await check_page(browser, { assertions, html })
					expect(result.results.map(item => item.ok)).toEqual([ true ])
					expect(result.network).toEqual([])
					expect(result.settled).toBe(true)
					expect(check_compliance(arm, html)).toEqual([])
				}
			)
		}
		test(
			"a failing assertion carries a message",
			async () => {
				let result = await check_page(
					browser,
					{
						assertions: [
							{
								equals: "rgb(0, 0, 255)",
								property: "color",
								selector: "#a"
							}
						],
						html: pages.plain
					}
				)
				expect(result.results[0]?.ok).toBe(false)
				expect(result.results[0]?.message).toContain("#a")
			}
		)
		test(
			"a style that arrives through a delayed transition is read after it ends",
			async () => {
				let html = "<!doctype html><head><style>#a{color:red;transition:color 100ms 150ms}</style></head><body><p id=\"a\">x</p><script>document.getElementById(\"a\").offsetWidth;document.getElementById(\"a\").style.color=\"blue\"</script></body>"
				let result = await check_page(
					browser,
					{
						assertions: [
							{
								equals: "rgb(0, 0, 255)",
								property: "color",
								selector: "#a"
							}
						],
						html
					}
				)
				expect(result.results.map(item => item.ok)).toEqual([ true ])
			}
		)
		test(
			"an external URL is aborted and recorded",
			async () => {
				let html = "<!doctype html><head><link rel=\"stylesheet\" href=\"https://example.com/a.css\"></head><body><p id=\"a\">x</p></body>"
				let result = await check_page(
					browser,
					{
						assertions: [ { exists: true, selector: "#a" } ],
						html
					}
				)
				expect(result.network).toEqual([ "https://example.com/a.css" ])
				expect(result.results[0]?.ok).toBe(true)
			}
		)
		test(
			"an image path is served",
			async () => {
				let html = "<!doctype html><body><img id=\"a\" src=\"/img/x.png\"></body>"
				let result = await check_page(
					browser,
					{
						assertions: [ { exists: true, selector: "#a" } ],
						html
					}
				)
				expect(result.network).toEqual([])
			}
		)
	}
)