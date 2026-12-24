import { readFileSync } from "node:fs"
import { basename, extname } from "node:path"
import { pathToFileURL } from "node:url"
const BIG_READ = 300
const BIG_FILE_LINES = 400
const MAX_RANGE_LINES = 200
const BIG_CHARACTERS = 16000
const BIG_TODO_RANGE = 4000
const DEFAULT_LIMIT = 2000
const TODO_FILE = /^TODO.*\.md$/i
const WHOLE = new Set([ ".gif", ".ipynb", ".jpeg", ".jpg", ".pdf", ".png", ".svg", ".webp" ])
/**
 * @param {string} input
 * @returns {string}
 */
export function answer(input) {
	/** @type {{ tool_input?: { file_path?: unknown, limit?: unknown, offset?: unknown } }} */
	let hook
	try {
		hook = JSON.parse(input)
	} catch {
		return ""
	}
	const { file_path: path, limit, offset } = hook.tool_input ?? {}
	if (typeof path != "string" || WHOLE.has(extname(path).toLowerCase())) {
		return ""
	}
	const ranged = limit != null || offset != null
	let lines = 1
	let characters = 0
	let range_lines = 0
	let range_characters = 0
	try {
		const text = readFileSync(path, "utf8")
		characters = text.length
		const all = text.split("\n")
		lines = all.length
		const start = typeof offset == "number" && offset > 1 ? offset - 1 : 0
		const count = typeof limit == "number" && limit > 0 ? limit : DEFAULT_LIMIT
		const range = all.slice(start, start + count)
		range_lines = range.length
		range_characters = range.join("\n").length
	} catch {
		return ""
	}
	const todo = TODO_FILE.test(basename(path))
	if (todo) {
		if (range_characters <= BIG_TODO_RANGE) {
			return ""
		}
	} else if (ranged && (limit != null || lines <= BIG_FILE_LINES)) {
		if (range_characters <= BIG_CHARACTERS) {
			return ""
		}
	} else if (lines <= BIG_READ && characters <= BIG_CHARACTERS) {
		return ""
	}
	const first = typeof offset == "number" && offset > 1 ? offset : 1
	const size = `${path} has ${lines} lines, ${characters} characters.`
	const reason = todo
		? `${size} Run the level check its head names, if any; otherwise \`node .claude/scripts/todo_ready.js\` for the ready items, and Grep for the ids you need. Then Read only those lines with offset and limit. This range is ${range_lines} lines, ${range_characters} characters (limit ${BIG_TODO_RANGE}): one item is one line, so Grep \`-n\` its id, then Read with offset at its line and limit: 1.`
		: `${size} Find the lines first with Grep \`-n\`, then Read by offset and limit (at most ${MAX_RANGE_LINES} lines and ${BIG_CHARACTERS} characters a Read; from line ${first} the largest safe limit is ${safe_limit(path, first)}).`
	return JSON.stringify(
		{
			hookSpecificOutput: {
				hookEventName: "PreToolUse",
				permissionDecision: "deny",
				permissionDecisionReason: reason
			}
		}
	)
}
/**
 * @param {string} path
 * @param {number} first
 * @returns {number}
 */
function safe_limit(path, first) {
	const all = readFileSync(path, "utf8").split("\n")
		.slice(first - 1, first - 1 + MAX_RANGE_LINES)
	let used = 0
	let count = 0
	for (const line of all) {
		used += line.length + 1
		if (used > BIG_CHARACTERS) {
			break
		}
		count++
	}
	return Math.max(count, 1)
}
if (process.argv[1] && import.meta.url == pathToFileURL(process.argv[1]).href) {
	const output = answer(readFileSync(0, "utf8"))
	if (output) {
		process.stdout.write(`${output}\n`)
	}
}