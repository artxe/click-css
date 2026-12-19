import { compile, load } from "./dom.js"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { describe, it } from "vitest"
const guide = readFileSync(
	new URL("../rules/click-css.md", import.meta.url),
	"utf8"
)
/** @type {[string, string, string][]} */
const examples = [
	[
		":hover/background=#eee",
		":hover/background=#eee",
		"background:#eee"
	],
	[ ">li/padding=8px", ">li/padding=8px", "padding:8px" ],
	[ "_a/color=red", "_a/color=red", "color:red" ],
	[
		"[data-open]/display=flex",
		"[data-open]/display=flex",
		"display:flex"
	],
	[
		"gtc=1fr @lg@gtc=repeat(4,1fr)!",
		"@lg@gtc=repeat(4,1fr)!",
		"grid-template-columns:repeat(4,1fr)"
	],
	[
		"@max-width=639px@display=none",
		"@max-width=639px@display=none",
		"@media (max-width:639px)"
	],
	[
		"@@container_min-width=480px@flex-direction=row",
		"@@container_min-width=480px@flex-direction=row",
		"@container (min-width:480px)"
	],
	[
		"url(/img/icon\\_pdf.png?v\\=2)",
		"bgi=url(/img/icon\\_pdf.png?v\\=2)",
		"url(/img/icon_pdf.png?v=2)"
	],
	[
		"content='a;b\\=c'",
		"content='a;b\\=c'",
		"content:'a;b=c'"
	]
]
describe(
	"rules/click-css.md",
	() => {
		it(
			"names what the reset sets",
			() => {
				const reset = load().reset
				assert.ok(reset.includes("font:inherit"))
				assert.ok(reset.includes("flex-shrink:0"))
				assert.ok(guide.includes("`font:inherit`, `flex-shrink:0`"))
			}
		)
		it(
			"opens with a paths frontmatter for .claude/rules",
			() => {
				assert.match(
					guide,
					/^---\npaths:\n {2}- "\*\*\/\*\.\{html,htm,jsx,tsx,vue,svelte,astro,php,cshtml,razor\}"\n---\n/
				)
			}
		)
		it(
			"stays short enough to sit in every session's context",
			() => {
				assert.ok(
					guide.split("\n").length <= 20,
					"the guide grew past 20 lines"
				)
				assert.ok(
					Buffer.byteLength(guide) <= 2000,
					"the guide grew past 2000 bytes"
				)
			}
		)
		for (const [ shown, token, expected ] of examples) {
			it(
				token + "  ->  " + expected,
				() => {
					assert.ok(
						guide.includes("`" + shown),
						"the guide no longer shows " + shown
					)
					assert.ok(compile(token).includes(expected))
				}
			)
		}
	}
)