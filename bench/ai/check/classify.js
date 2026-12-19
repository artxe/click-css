/** @import { ClassifyInput, ClassifyResult } from "../private.d.ts" */
let unitless = new Set(
	[
		"aspect-ratio",
		"column-count",
		"flex",
		"flex-grow",
		"flex-shrink",
		"font-weight",
		"line-height",
		"opacity",
		"order",
		"tab-size",
		"z-index"
	]
)
let reset_properties = [
	"background-color",
	"border",
	"color",
	"cursor",
	"font-size",
	"font-weight",
	"list-style",
	"margin",
	"padding",
	"text-decoration"
]
let escape_properties = new Set(
	[
		"background-image",
		"content",
		"font-family",
		"grid-template-areas",
		"quotes"
	]
)
let foreign_regex = new RegExp(
	"^(?:[a-z0-9-]+:)*-?(?:p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|ml|mr|w|h|size|min-w|max-w|min-h|max-h|text|bg|border|rounded|gap|space-x|space-y|justify|items|self|font|leading|tracking|shadow|opacity|z|top|left|right|bottom|inset|grid|col|row|overflow|cursor|transition|duration|ring|outline|underline|order|basis|grow|shrink)-[a-z0-9.%/#\\[\\]-]+$"
)
let foreign_bare = new Set(
	[
		"hidden",
		"truncate",
		"uppercase",
		"lowercase",
		"capitalize",
		"underline",
		"italic",
		"rounded",
		"shadow",
		"border",
		"container",
		"sr-only"
	]
)
/**
 * @param {{ property: string, value: string }} declaration
 * @returns {boolean}
 */
function bad_unit({ property, value }) {
	if (/px\s*px|pxpx/.test(value)) {
		return true
	}
	if (unitless.has(property)) {
		return false
	}
	return /(?:^|\s)-?(?:\d*\.\d+|[1-9]\d*)(?=\s|$)/.test(value)
}
/**
 * @param {string} html
 * @returns {string[]}
 */
function class_tokens(html) {
	let tokens = new Set()
	for (let match of html.matchAll(/\bclass\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
		for (let token of (match[1] ?? match[2] ?? "").split(/\s+/)) {
			if (token) {
				tokens.add(token)
			}
		}
	}
	return [ ...tokens ]
}
/**
 * @param {ClassifyInput} input
 * @returns {ClassifyResult}
 */
export function classify({ css, failures, html, plain_rates = {} }) {
	let tokens = class_tokens(html)
	let rules = parse_rules(css)
	let trial = new Set()
	if (
		/<style\b/i.test(html)
			|| /<[a-z][^>]*\sstyle\s*=/i.test(html)
			|| tokens.some(is_foreign)
	) {
		trial.add("foreign")
	}
	let own = tokens.filter(token => !is_foreign(token))
	if (own.some(token => is_dead(token, rules))) {
		trial.add("dead-token")
	}
	if (own.some(is_grammar_mistake)) {
		trial.add("grammar")
	}
	/** @type {ClassifyResult["failures"]} */
	let per_failure = failures.map(
		failure => {
			if ((plain_rates[failure.id] ?? 0) > 0.5) {
				return { categories: [ "task" ], id: failure.id }
			}
			let categories = new Set()
			let property = failure.property
			let hits = rules.filter(
				rule => rule.declarations.some(
					declaration => relates(declaration.property, property)
				)
			)
			if (hits.some(
				rule => rule.declarations.some(
					declaration => relates(declaration.property, property)
						&& bad_unit(declaration)
				)
			)) {
				categories.add("unit")
			}
			if (!hits.length && reset_properties.some(
				name => property === name || property.startsWith(`${name}-`)
			)) {
				categories.add("reset")
			}
			if (new Set(hits.map(rule => rule.selector)).size >= 2) {
				categories.add("priority")
			}
			if (
				escape_properties.has(property) && own.some(is_escape_mistake)
			) {
				categories.add("escape")
			}
			return { categories: [ ...categories ], id: failure.id }
		}
	)
	let all = new Set(trial)
	for (let { categories } of per_failure) {
		for (let category of categories) {
			all.add(category)
		}
	}
	let real = [ ...all ].filter(category => category !== "task")
	if (failures.length && !all.size) {
		all.add("other")
	} else if (
		failures.length
			&& !real.length
			&& !per_failure.some(entry => entry.categories.includes("task"))
	) {
		all.add("other")
	}
	return { categories: [ ...all ].sort(), failures: per_failure }
}
/**
 * @param {string} token
 * @returns {string}
 */
function css_escape(token) {
	return token.replace(/[^A-Za-z0-9_-]/g, "\\$&")
}
/**
 * @param {string} token
 * @param {ReturnType<typeof parse_rules>} rules
 * @returns {boolean}
 */
function is_dead(token, rules) {
	let own = `.${css_escape(token)}`
	let matching = rules.filter(
		rule => rule.selector.split(/(?<!\\),/).some(
			part => {
				let index = part.indexOf(own)
				let next = part[index + own.length] ?? ""
				return index !== -1 && !/[\\A-Za-z0-9_-]/.test(next)
			}
		)
	)
	if (!matching.length) {
		return /[=;]|^[:>_[@]/.test(token) || /^[a-z-]+:[^:]/.test(token)
	}
	return matching.some(rule => !rule.declarations.length && !rule.nested)
}
/**
 * @param {string} token
 * @returns {boolean}
 */
function is_escape_mistake(token) {
	if (!/.[:=]./.test(token)) {
		return false
	}
	let bare = token.replace(/\\./g, "")
	if (bare.endsWith("\\") || (bare.match(/'/g) ?? []).length % 2) {
		return true
	}
	bare = bare.replace(/'[^']*'/g, "")
	if (/url\([^)]*[_=]/.test(bare)) {
		return true
	}
	return [ [ "(", ")" ], [ "[", "]" ], [ "{", "}" ] ].some(
		([ open = "", close = "" ]) => bare.split(open).length !== bare.split(close).length
	)
}
/**
 * @param {string} token
 * @returns {boolean}
 */
function is_foreign(token) {
	if (/[=/@;]/.test(token.replace(/\[[^\]]*\]/g, ""))) {
		return false
	}
	return foreign_bare.has(token)
		|| foreign_regex.test(token.replace(/\[[^\]]*\]/g, "[x]"))
}
/**
 * @param {string} token
 * @returns {boolean}
 */
function is_grammar_mistake(token) {
	let bare = token.replace(/\([^)]*\)|\[[^\]]*\]|'[^']*'/g, "")
	if (/^[a-z]/.test(bare)) {
		let slash = bare.indexOf("/")
		return slash !== -1 && bare.indexOf("=") > slash
	}
	if (bare.startsWith("@@")) {
		return false
	}
	if (bare.startsWith("@")) {
		return bare.split("@").length < 3
	}
	if (/^[:>_]/.test(bare)) {
		return !bare.includes("/") && bare.includes("=")
	}
	return false
}
/**
 * @param {string} css
 * @returns {{ declarations: { property: string, value: string }[], nested: boolean, selector: string }[]}
 */
function parse_rules(css) {
	/** @type {{ body: string, nested: boolean, selector: string }[]} */
	let stack = []
	/** @type {{ body: string, nested: boolean, selector: string }[]} */
	let done = []
	let buffer = ""
	for (let char of css) {
		let top = stack.at(-1)
		if (char === "{") {
			let cut = (buffer.match(/^(?:[^\\]|\\[^])*;/)?.[0].length ?? 0)
			if (top) {
				top.body += buffer.slice(0, cut)
				top.nested = true
			}
			stack.push(
				{
					body: "",
					nested: false,
					selector: buffer.slice(cut).trim()
				}
			)
			buffer = ""
		} else if (char === "}") {
			if (top) {
				top.body += buffer
				done.push(top)
				stack.pop()
			}
			buffer = ""
		} else {
			buffer += char
		}
	}
	return done.map(
		({ body, nested, selector }) => ({
			declarations: body.split(";").map(
				part => {
					let index = part.indexOf(":")
					return {
						property: part.slice(0, index).trim(),
						value: part.slice(index + 1).trim()
					}
				}
			)
				.filter(declaration => declaration.property),
			nested,
			selector
		})
	)
}
/**
 * @param {string} declared
 * @param {string} property
 * @returns {boolean}
 */
function relates(declared, property) {
	return declared === property || property.startsWith(`${declared}-`)
}