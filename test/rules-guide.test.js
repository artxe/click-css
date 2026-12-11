import { compile, escape, load } from "./dom.js"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { describe, it } from "vitest"
const guide = readFileSync(
	new URL("../rules/click-css.md", import.meta.url),
	"utf8"
)
/** `&` stands for the class's own selector in a guide example. */
const example_regex = /^- `([^`]+)` -> `([^`]+)`$/gm
/**
 * @param {string} token
 * @returns {string}
 */
function own_selector(token) {
	if (token[0] != "@") {
		return "." + escape(token)
	}
	const i = token.indexOf("@", 2)
	return ".\\@" + escape(token.slice(1, i)) + "\\@" + escape(token.slice(i + 1))
}
const source = readFileSync(
	new URL("../src/click-css.js", import.meta.url),
	"utf8"
)
/**
 * @param {string} name
 * @returns {string[]}
 */
function keys_of(name) {
	return map_of(name)
		.map(entry => entry.split(" ")[0] ?? "")
		.sort()
}
/**
 * @param {string} name
 * @returns {string[]}
 */
function map_of(name) {
	return [
		...((source.split("let " + name + " ")[1] ?? "").split("\n\t)")[0] ?? "").matchAll(/\[ "([^"]+)", "([^"]+)" \]/g)
	]
		.map(m => m[1] + " " + m[2])
		.sort()
}
/**
 * @param {string} prefix
 * @returns {string[]}
 */
function span_after(prefix) {
	const span = (guide.split(prefix)[1] ?? "").match(/^`([^`]+)`/)?.[1] ?? ""
	return prefix.includes("reset") ? [ span ] : span.split(" ").sort()
}
describe(
	"rules/click-css.md",
	() => {
		it(
			"lists the media conditions of the source",
			() => {
				assert.deepEqual(
					span_after("Built-in conditions: "),
					keys_of("shorthand_for_media_condition")
				)
			}
		)
		it(
			"lists the property shorthands of the source",
			() => {
				const section = guide.split("\n## Shorthands\n")[1]?.split("\n## ")[0] ?? ""
				const listed = section
					.split("\n")
					.filter(
						line => /^[\w-]+ [a-z-]+(, [\w-]+ [a-z-]+)*$/.test(line)
					)
					.flatMap(line => line.split(", "))
					.sort()
				assert.ok(
					listed.length > 100,
					"found " + listed.length + " shorthands"
				)
				assert.deepEqual(listed, map_of("shorthand_for_properties"))
			}
		)
		it(
			"lists the value shorthands of the source",
			() => {
				assert.deepEqual(
					span_after("Value shorthands are whole classes only: "),
					keys_of("shorthand_for_values")
				)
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
			"prints the reset the library injects",
			() => {
				assert.equal(
					span_after("It injects this reset before everything: ").join(""),
					load().reset
				)
			}
		)
		it(
			"stays short enough to sit in every session's context",
			() => {
				assert.ok(
					guide.split("\n").length <= 110,
					"the guide grew past 110 lines"
				)
				assert.ok(
					Buffer.byteLength(guide) <= 9500,
					"the guide grew past 9500 bytes"
				)
			}
		)
		const examples = [ ...guide.matchAll(example_regex) ]
		it(
			"states token -> CSS examples",
			() => {
				assert.ok(
					examples.length >= 20,
					"found " + examples.length + " examples"
				)
			}
		)
		for (const [ , token = "", expected = "" ] of examples) {
			it(
				token + "  ->  " + expected,
				() => {
					const css = compile(token)
					assert.equal(css.split(own_selector(token)).join("&"), expected)
				}
			)
		}
	}
)