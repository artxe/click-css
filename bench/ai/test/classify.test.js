import { classify } from "../check/classify.js"
import { describe, expect, test } from "vitest"
/**
 * @param {string} html
 * @param {string} css
 * @param {string} property
 * @param {Record<string, number>} [plain_rates]
 * @returns {string[]}
 */
function run(html, css, property, plain_rates) {
	return classify(
		{
			css,
			failures: [ { id: "a", property } ],
			html,
			plain_rates
		}
	).categories
}
describe(
	"classify",
	() => {
		test(
			"Tailwind-shaped tokens are foreign",
			() => {
				expect(
					run("<p class=\"p-4 md:flex\">x</p>", "", "padding-top")
				).toContain("foreign")
			}
		)
		test(
			"a Tailwind url() token is foreign, not an escape failure",
			() => {
				let categories = run(
					"<div class=\"bg-[url(/img/banner_wide.png)]\">x</div>",
					"",
					"background-image"
				)
				expect(categories).toContain("foreign")
				expect(categories).not.toContain("escape")
			}
		)
		test(
			"a bare number left on a length is a unit failure",
			() => {
				expect(
					run(
						"<p class=\"margin=~8\">x</p>",
						".margin\\=\\~8{margin:8}",
						"margin-top"
					)
				).toContain("unit")
			}
		)
		test(
			"a colon-style property:value token compiles like = and is neither dead nor an escape failure",
			() => {
				let categories = run(
					"<div class=\"background-image:url(/img/banner\\_wide.png)\">x</div>",
					".background-image\\:url\\(\\/img\\/banner\\\\_wide\\.png\\){background-image:url(/img/banner_wide.png)}",
					"background-image"
				)
				expect(categories).not.toContain("dead-token")
				expect(categories).not.toContain("escape")
			}
		)
		test(
			"a comma escaped in a selector is not a dead token",
			() => {
				expect(
					run(
						"<p class=\"ff=system-ui,sans-serif\">x</p>",
						".ff\\=system-ui\\,sans-serif{font-family:system-ui,sans-serif}",
						"font-family"
					)
				).not.toContain("dead-token")
			}
		)
		test(
			"a correctly escaped url() is not an escape failure",
			() => {
				expect(
					run(
						"<div class=\"bgi=url(/img/banner\\_wide.png)\">x</div>",
						".bgi\\=url\\(\\/img\\/banner\\\\_wide\\.png\\){background-image:url(/img/banner_wide.png)}",
						"background-image"
					)
				).not.toContain("escape")
			}
		)
		test(
			"a descendant token with an escaped semicolon in its selector is not a dead token",
			() => {
				expect(
					run(
						"<nav class=\"_a/fs=14;c=red\">x</nav>",
						"._a\\/fs\\=14\\;c\\=red a { font-size: 14px; color: red; }",
						"color"
					)
				).not.toContain("dead-token")
			}
		)
		test(
			"a failing property with no rule that the reset explains is a reset failure",
			() => {
				expect(
					run(
						"<h1 class=\"color=red\">x</h1>",
						".color\\=red{color:red}",
						"font-weight"
					)
				).toContain("reset")
			}
		)
		test(
			"a media token with one at sign is a grammar failure",
			() => {
				expect(run("<a class=\"@sm\">x</a>", "", "padding-top")).toContain("grammar")
			}
		)
		test(
			"a slash in a declaration token is a grammar failure",
			() => {
				expect(
					run(
						"<a class=\"hover/color=red\">x</a>",
						".hover\\/color\\=red{hover/color:red}",
						"color"
					)
				).toContain("grammar")
			}
		)
		test(
			"a style attribute is foreign",
			() => {
				expect(
					run(
						"<p style=\"color:red\" class=\"c=red\">x</p>",
						".c\\=red{color:red}",
						"color"
					)
				).toContain("foreign")
			}
		)
		test(
			"a token that compiled to no rule is a dead token",
			() => {
				expect(
					run("<p class=\"paddng=8\">x</p>", "", "padding-top")
				).toContain("dead-token")
			}
		)
		test(
			"a token whose only declaration the browser dropped is a dead token",
			() => {
				expect(
					run(
						"<p class=\"display=flexx\">x</p>",
						".display\\=flexx { }",
						"display"
					)
				).toContain("dead-token")
			}
		)
		test(
			"a working token is not dead",
			() => {
				expect(
					run(
						"<p class=\"color=red\">x</p>",
						".color\\=red{color:red}",
						"color"
					)
				).toEqual([ "other" ])
			}
		)
		test(
			"a wrapper rule holding nested rules is not a dead token",
			() => {
				expect(
					run(
						"<p class=\"color=red\">x</p>",
						".color\\=red { &:hover { color: red; } }",
						"color"
					)
				).not.toContain("dead-token")
			}
		)
		test(
			"an assertion also failing in most plain trials is a task failure",
			() => {
				let result = classify(
					{
						css: "",
						failures: [ { id: "a", property: "padding-top" } ],
						html: "<p class=\"paddng=8\">x</p>",
						plain_rates: { a: 0.8 }
					}
				)
				expect(result.failures).toEqual([ { categories: [ "task" ], id: "a" } ])
			}
		)
		test(
			"an unclosed quote on an escape-prone property is an escape failure",
			() => {
				expect(
					run("<p class=\"content='a\">x</p>", "", "content")
				).toContain("escape")
			}
		)
		test(
			"an unescaped underscore inside a colon-style url() is an escape failure",
			() => {
				expect(
					run(
						"<div class=\"background-image:url(/img/banner_wide.png)\">x</div>",
						".background-image\\:url\\(\\/img\\/banner_wide\\.png\\){background-image:url(/img/banner wide.png)}",
						"background-image"
					)
				).toContain("escape")
			}
		)
		test(
			"an unescaped underscore inside url() is an escape failure",
			() => {
				expect(
					run(
						"<div class=\"bgi=url(/img/banner_wide.png)\">x</div>",
						".bgi\\=url\\(\\/img\\/banner_wide\\.png\\){background-image:url(/img/banner wide.png)}",
						"background-image"
					)
				).toContain("escape")
			}
		)
		test(
			"an unexplained failure is other",
			() => {
				expect(
					run(
						"<p class=\"color=red\">x</p>",
						".color\\=red{color:red}",
						"width"
					)
				).toEqual([ "other" ])
			}
		)
		test(
			"px added twice is a unit failure",
			() => {
				expect(
					run(
						"<p class=\"p=8px\">x</p>",
						".p\\=8px{padding:8pxpx}",
						"padding-top"
					)
				).toContain("unit")
			}
		)
		test(
			"two rules on the failing property are a priority failure",
			() => {
				expect(
					run(
						"<ul class=\">li/color=red\"><li class=\"color=blue\">x</li></ul>",
						".\\>li\\/color\\=red>li{color:red}.color\\=blue{color:blue}",
						"color"
					)
				).toContain("priority")
			}
		)
		test(
			"unitless properties keep bare numbers",
			() => {
				expect(
					run(
						"<p class=\"lh=1.4\">x</p>",
						".lh\\=1\\.4{line-height:1.4}",
						"line-height"
					)
				).not.toContain("unit")
			}
		)
	}
)