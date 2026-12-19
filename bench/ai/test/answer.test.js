import { apply_edits, extract_html } from "../answer.js"
import { describe, expect, test } from "vitest"
describe(
	"apply_edits",
	() => {
		let seed = "<p>one</p>\n<p>two</p>\n<p>three</p>"
		test(
			"a SEARCH that does not match fails apply",
			() => {
				expect(apply_edits(seed, edit("<p>four</p>", "x"))).toMatchObject({ category: "apply" })
			}
		)
		test(
			"a SEARCH that matches twice fails apply",
			() => {
				expect(
					apply_edits("<p>a</p><p>a</p>", edit("<p>a</p>", "x"))
				).toMatchObject({ category: "apply" })
			}
		)
		test(
			"an answer without blocks fails apply",
			() => {
				expect(apply_edits(seed, "done")).toMatchObject({ category: "apply" })
			}
		)
		test(
			"applies blocks in order",
			() => {
				let text = `${edit("<p>one</p>", "<p>1</p>")}\n\n${edit("<p>1</p>\n<p>two</p>", "<p>2</p>")}`
				expect(apply_edits(seed, text)).toEqual({ html: "<p>2</p>\n<p>three</p>" })
			}
		)
		test(
			"replacement text is taken literally",
			() => {
				expect(apply_edits(seed, edit("<p>two</p>", "<p>$&</p>"))).toEqual({ html: "<p>one</p>\n<p>$&</p>\n<p>three</p>" })
			}
		)
		/**
		 * @param {string} search
		 * @param {string} replace
		 * @returns {string}
		 */
		function edit(search, replace) {
			return `<<<<<<< SEARCH\n${search}\n=======\n${replace}\n>>>>>>> REPLACE`
		}
	}
)
describe(
	"extract_html",
	() => {
		test(
			"anything else is a format failure",
			() => {
				expect(extract_html("Sure, here you go")).toMatchObject({ category: "format" })
			}
		)
		test(
			"takes a bare document",
			() => {
				expect(extract_html("  <!DOCTYPE html><p>a</p>")).toEqual({ html: "<!DOCTYPE html><p>a</p>" })
				expect(extract_html("<HTML><p>a</p></HTML>")).toEqual({ html: "<HTML><p>a</p></HTML>" })
			}
		)
		test(
			"takes the first html fenced block",
			() => {
				let text = "Here:\n```html\n<!doctype html><p>a</p>\n```\nand\n```html\n<p>b</p>\n```"
				expect(extract_html(text)).toEqual({ html: "<!doctype html><p>a</p>" })
			}
		)
	}
)