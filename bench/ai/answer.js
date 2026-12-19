/** @import { Answer } from "./private.d.ts" */
/**
 * @param {string} seed
 * @param {string} text
 * @returns {Answer}
 */
export function apply_edits(seed, text) {
	let blocks = [
		...text.replaceAll("\r\n", "\n").matchAll(
			/^<<<<<<< SEARCH\n([\s\S]*?)\n?=======\n([\s\S]*?)\n?>>>>>>> REPLACE[^\S\n]*$/gm
		)
	]
	if (!blocks.length) {
		return {
			category: "apply",
			message: "no edit blocks in the answer"
		}
	}
	let html = seed
	let number = 0
	for (let [ , search = "", replace = "" ] of blocks) {
		number++
		if (!search) {
			return {
				category: "apply",
				message: `edit block ${number} has an empty SEARCH`
			}
		}
		let first = html.indexOf(search)
		if (first === -1) {
			return {
				category: "apply",
				message: `edit block ${number}: SEARCH does not match the page`
			}
		}
		if (html.indexOf(search, first + 1) !== -1) {
			return {
				category: "apply",
				message: `edit block ${number}: SEARCH matches more than once`
			}
		}
		html = html.slice(0, first) + replace + html.slice(first + search.length)
	}
	return { html }
}
/**
 * @param {string} text
 * @returns {Answer}
 */
export function extract_html(text) {
	let fenced = text.match(/```html[^\S\n]*\r?\n([\s\S]*?)\r?\n?```/i)
	if (fenced) {
		return { html: fenced[1] ?? "" }
	}
	let trimmed = text.trim()
	if (/^<!doctype|^<html/i.test(trimmed)) {
		return { html: trimmed }
	}
	return {
		category: "format",
		message: "no ```html block and no HTML document in the answer"
	}
}