import factory from "../src/click-css.js?factory"
import { Script } from "node:vm"
/**
 * @param {...string} names
 * @returns {string}
 */
export function compile(...names) {
	const a = load().via_class_change(...names)
	const b = load().via_insertion(...names)
	if (a !== b) {
		throw Error(
			"the collection paths diverged\n  class change: " + JSON.stringify(a)
				+ "\n  insertion: " + JSON.stringify(b)
		)
	}
	return a
}
/**
 * @param {string} css
 * @returns {string}
 */
export function declarations(css) {
	let out = css
	for (let depth = css[0] == "@" ? 2 : 1; depth--;) {
		const i = find_brace(out)
		if (i < 0) {
			return ""
		}
		out = out.slice(i + 1, out.lastIndexOf("}"))
	}
	return out
}
/**
 * @param {string} text
 * @returns {string}
 */
function decode_entities(text) {
	return text
		.replace(/&lt;/g, "<")
		.replace(/&gt;/g, ">")
		.replace(/&quot;/g, "\"")
		.replace(/&nbsp;/g, "\xa0")
		.replace(/&amp;/g, "&")
}
/**
 * @param {string | null} class_attribute
 * @param {ElementStub[]} [descendants]
 * @returns {ElementStub}
 */
export function element(class_attribute, descendants = []) {
	/** @type {ElementStub} */
	const stub = {
		getAttribute: name => name == "class" ? class_attribute : null,
		nodeType: 1,
		parentNode: null,
		querySelectorAll: () => descendants.filter(e => e.getAttribute("class") !== null)
	}
	for (const e of descendants) {
		e.parentNode ??= stub
	}
	return stub
}
/**
 * @param {string} value
 * @returns {string}
 */
export function escape(value) {
	const s = String(value)
	let out = ""
	for (let i = 0; i < s.length; i++) {
		const c = s.charCodeAt(i)
		if (c === 0) {
			out += "�"
		} else if (
			(c >= 0x1 && c <= 0x1f) || c === 0x7f
				|| (i === 0 && c >= 0x30 && c <= 0x39)
				|| (i === 1 && c >= 0x30 && c <= 0x39 && s.charCodeAt(0) === 0x2d)
		) {
			out += "\\" + c.toString(16) + " "
		} else if (i === 0 && c === 0x2d && s.length === 1) {
			out += "\\" + s[i]
		} else if (
			c >= 0x80 || c === 0x2d || c === 0x5f
				|| (c >= 0x30 && c <= 0x39) || (c >= 0x41 && c <= 0x5a) || (c >= 0x61 && c <= 0x7a)
		) {
			out += s[i]
		} else {
			out += "\\" + s[i]
		}
	}
	return out
}
/**
 * @param {string} css
 * @returns {number}
 */
function find_brace(css) {
	for (let i = 0; i < css.length; i++) {
		if (css[i] == "\\") {
			i++
		} else if (css[i] == "{") {
			return i
		}
	}
	return -1
}
/**
 * @param {string} [source]
 * @param {{ root?: ElementStub }} [page]
 * @returns {Instance}
 */
export function load(source, { root = element(null) } = {}) {
	/** @type {StyleStub[]} */
	const styles = []
	const body = element(null)
	/** @type {((records: MutationRecordStub[]) => void)[]} */
	const observers = []
	/** @type {string | null} */
	let theme = null
	Object.assign(
		globalThis,
		{
			CSS: { escape },
			MutationObserver: class {
				/** @param {(records: MutationRecordStub[]) => void} callback */
				constructor(callback) {
					observers.push(callback)
				}
				observe() {}
			},
			click: undefined,
			document: {
				createElement: style_element,
				documentElement: root,
				head: {
					append: (/** @type {StyleStub[]} */ ...nodes) => {
						styles.push(...nodes)
					}
				}
			},
			localStorage: { getItem: () => theme }
		}
	)
	if (source === undefined) {
		factory()
	} else {
		new Script(source).runInThisContext()
	}
	const build = globalThis.click
	const reset = styles[0]?.textContent ?? ""
	const on_attribute = /** @type {(records: MutationRecordStub[]) => void} */(observers[0])/**/
	const on_child_list = /** @type {(records: MutationRecordStub[]) => void} */(observers[1])/**/
	return {
		added,
		insert,
		rebuild: next => {
			theme = next ?? null
			build()
			return all()
		},
		reset,
		styles,
		via_class_change: (...names) => {
			on_attribute([ { addedNodes: [], target: element(names.join(" ")) } ])
			return added()
		},
		via_insertion: (...names) => {
			const attribute = serialize_attribute(names.join(" "))
			return insert(parse_html(`<div class="${attribute}"></div>`))
		},
		via_insertion_html: outer_html => insert(parse_html(outer_html))
	}
	/** @returns {string} */
	function added() {
		return all().slice(reset.length)
	}
	/** @returns {string} */
	function all() {
		return styles.map(
			style => style.textContent + style.sheet.cssRules.map(rule => rule.cssText).join("")
		)
			.join("")
	}
	/**
	 * @param {...ElementStub} nodes
	 * @returns {string}
	 */
	function insert(...nodes) {
		on_child_list(nodes.map(node => ({ addedNodes: [ node ], target: node.parentNode ?? body })))
		return added()
	}
}
/**
 * @param {string} html
 * @returns {ElementStub}
 */
export function parse_html(html) {
	const tags = [ ...html.matchAll(/<[a-zA-Z][^\s/>]*([^>]*)>/g) ].map(
		m => {
			const value = (m[1] ?? "").match(/(?:^|\s)class="([^"]*)"/)?.[1]
			return element(value === undefined ? null : decode_entities(value))
		}
	)
	const [ root = element(null), ...descendants ] = tags
	return element(root.getAttribute("class"), descendants)
}
/**
 * @param {string} css
 * @returns {string}
 */
export function prelude(css) {
	return css[0] == "@" ? css.slice(0, find_brace(css)).trim() : ""
}
/**
 * @param {string} text
 * @returns {string}
 */
function serialize_attribute(text) {
	return text
		.replace(/&/g, "&amp;")
		.replace(/ /g, "&nbsp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
}
/** @returns {StyleStub} */
function style_element() {
	let text = ""
	/** @type {StyleStub} */
	const style = {
		setAttribute() {},
		sheet: {
			cssRules: [],
			insertRule: (rule, index = 0) => {
				if (rule.includes(":-rejected{") || index > style.sheet.cssRules.length) {
					throw Error("rejected rule: " + rule)
				}
				style.sheet.cssRules.splice(index, 0, { cssText: rule })
				return index
			}
		},
		get textContent() {
			return text
		},
		set textContent(value) {
			text = value
			style.sheet.cssRules.length = 0
			style.writes++
		},
		writes: 0
	}
	return style
}
/** @returns {ElementStub} */
export function text_node() {
	return (
		{
			getAttribute: () => {
				throw Error("a text node has no attributes")
			},
			nodeType: 3,
			parentNode: null,
			querySelectorAll: () => {
				throw Error("a text node has no descendants")
			}
		}
	)
}