import { APART, ITEM, WORD, items_in_now, mark_for, prune_claims, read_claims } from "./todo_claims.js"
import { existsSync, readFileSync } from "node:fs"
import { pathToFileURL } from "node:url"
const BRACKET_ID = /^\[([^\]]*)\]/
const LINE_BREAK = /\r?\n/
const CUT = 160
const LATER = /^\+\d+ later /
const PLAIN_CUT = 200
/**
 * @param {string[]} lines
 * @param {(line: string) => string} cut
 * @returns {string}
 */
function capped(lines, cut) {
	const out = lines.slice(0, 40).map(cut)
	const rest = lines.slice(40).map(line => BRACKET_ID.exec(line)?.[1] ?? line)
	if (rest.length) {
		out.push(`+${rest.length} more: ${rest.join(" ")}`)
	}
	return out.join("\n")
}
/**
 * @param {string} text
 * @returns {string}
 */
export function head(text) {
	const lines = text.split(LINE_BREAK)
	const end = lines.findIndex(line => line.startsWith("## "))
	const top = lines.slice(0, end < 0 ? lines.length : end)
	const plain = !lines.some(line => line.trim() == "## Level 0")
	const out = plain ? top.map(line => line.slice(0, PLAIN_CUT)) : top
	while (out.length && out[out.length - 1]?.trim() == "") {
		out.pop()
	}
	const waiting = lines.findIndex(line => line.trim() == "## Waiting")
	if (waiting >= 0) {
		out.push("", "## Waiting")
		for (const line of lines.slice(waiting + 1)) {
			if (line.startsWith("## ")) {
				break
			}
			if (line.startsWith("- ")) {
				out.push(line.length > CUT ? `${line.slice(0, CUT).trimEnd()}...` : line)
			}
		}
	}
	return out.join("\n")
}
/**
 * @param {string} text
 * @param {string} id
 * @returns {string}
 */
export function item(text, id) {
	const line = text.split(LINE_BREAK).find(each => each.startsWith(`- [${id}]`))
	return line ?? `no item [${id}]`
}
/**
 * @param {string} line
 * @returns {boolean}
 */
function listable(line) {
	return line.startsWith("[") || line.startsWith("line ") || line == "no ## Level 0 section"
}
/**
 * @param {string[]} listed
 * @param {(line: string) => boolean} wanted
 * @param {(line: string) => string} cut
 * @returns {string}
 */
function listing(listed, wanted, cut) {
	const body = capped(listed.filter(line => listable(line) && wanted(line)), cut)
	return [ body, ...listed.filter(line => LATER.test(line)) ].filter(Boolean).join("\n")
}
/**
 * @param {string} text
 * @param {Map<string, { worktree: string, at: string, cut_off: boolean }>} claims
 * @param {boolean} [all]
 * @returns {string}
 */
export function ready(text, claims = new Map(), all = false) {
	const lines = text.split(LINE_BREAK)
	const start = lines.findIndex(line => line.trim() == "## Level 0")
	if (start < 0) {
		/** @type {string[]} */
		const items = []
		lines.forEach(
			(line, index) => {
				if (line.startsWith("- ")) {
					const over = line.length > 4000
						? " [over 4000: print wrapped, not Read]"
						: ""
					items.push(`line ${index + 1}, ${line.length} chars: ${line.slice(0, 60)}${over}`)
				}
			}
		)
		return [ "no ## Level 0 section", ...items ].join("\n")
	}
	const out = []
	const inside = all ? null : items_in_now(text)
	let later = 0
	for (const line of lines.slice(start + 1)) {
		if (line.startsWith("## ")) {
			break
		}
		const match = ITEM.exec(line)
		if (match) {
			const lead = match[2] ? `${match[1]} ${match[2].trim()} ` : `${match[1]} `
			const rest = (match[3] ?? "").trim()
			const room = Math.max(CUT - lead.length, 0)
			const id = (match[1] ?? "").slice(1, -1)
			if (inside && !inside.has(id)) {
				later++
				continue
			}
			const apart = APART.exec(match[2] ?? "")?.[1]?.match(WORD) ?? []
			const cut = rest.length > room
				? `${lead}${rest.slice(0, room).trimEnd()}...`
				: `${lead}${rest}`.trimEnd()
			out.push(cut + mark_for(id, apart, claims))
		} else if (line.includes("apart")) {
			out.push(line)
		}
	}
	if (later) {
		out.push(`+${later} later (--all lists them)`)
	}
	return out.join("\n")
}
/**
 * @param {string} path
 * @returns {string}
 */
function todo(path = "TODO.md") {
	if (!existsSync(path)) {
		process.stdout.write(`no ${path}: there are no items\n`)
		process.exit(0)
	}
	return readFileSync(path, "utf8")
}
if (process.argv[1] && import.meta.url == pathToFileURL(process.argv[1]).href) {
	const at = process.argv.indexOf("--all")
	const all = at > 1
	if (all) {
		process.argv.splice(at, 1)
	}
	if (process.argv[2] == "--item") {
		process.stdout.write(`${item(todo(process.argv[4]), process.argv[3] ?? "")}\n`)
	} else if (process.argv[2] == "--ids") {
		const text = todo(process.argv[3])
		prune_claims(text, ".tmp/claims")
		const listed = ready(text, read_claims(".tmp/claims"), all).split("\n")
		process.stdout.write(`${listing(listed, () => true, line => line)}\n`)
	} else if (process.argv[2] == "--grep") {
		const pattern = new RegExp(process.argv[3] ?? "", "i")
		const text = todo(process.argv[4])
		prune_claims(text, ".tmp/claims")
		const listed = ready(text, read_claims(".tmp/claims"), all).split("\n")
		process.stdout.write(`${listing(listed, line => pattern.test(line), line => line.slice(0, 120))}\n`)
	} else if (process.argv[2] == "--head") {
		process.stdout.write(`${head(todo(process.argv[3]))}\n`)
	} else {
		const text = todo(process.argv[2])
		prune_claims(text, ".tmp/claims")
		process.stdout.write(`${ready(text, read_claims(".tmp/claims"), all)}\n`)
	}
}