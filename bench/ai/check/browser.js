import { evaluate_in_page } from "./assert.js"
import fs from "node:fs"
import { chromium } from "playwright-core"
/** @import { Assertion, AssertionResult } from "../private.d.ts" */
const root = new URL("../../../", import.meta.url)
const png = Buffer.from(
	"iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
	"base64"
)
/** @type {Map<string, Buffer>} */
const cache = new Map()
/**
 * @param {import("playwright-core").Browser} browser
 * @param {{ html: string, assertions: Assertion[], max_ms?: number }} options
 * @returns {Promise<{ results: AssertionResult[], settled: boolean, network: string[], errors: string[] }>}
 */
export async function check_page(browser, { assertions, html, max_ms = 2000 }) {
	const { close, errors, network, page } = await open_page(browser, html)
	try {
		const { results, settled } = await page.evaluate(evaluate_in_page, { assertions, max_ms })
		return { errors, network, results, settled }
	} finally {
		await close()
	}
}
/**
 * @param {string} [channel]
 * @returns {Promise<import("playwright-core").Browser>}
 */
export async function launch(channel) {
	const channels = channel ? [ channel ] : [ "chrome", "msedge" ]
	const errors = []
	for (const name of channels) {
		try {
			return await chromium.launch({ args: [ "--mute-audio" ], channel: name, headless: true })
		} catch (error) {
			errors.push(`${name}: ${/** @type {Error} */(error)/**/.message.split("\n")[0]}`)
		}
	}
	throw new Error(`no browser could start (${errors.join("; ")})`)
}
/**
 * @param {import("playwright-core").Browser} browser
 * @param {string} html
 * @returns {Promise<{ close(): Promise<void>, errors: string[], network: string[], page: import("playwright-core").Page }>}
 */
export async function open_page(browser, html) {
	const context = await browser.newContext({ viewport: { height: 768, width: 1024 } })
	/** @type {string[]} */
	const network = []
	/** @type {string[]} */
	const errors = []
	try {
		await context.route(
			"**/*",
			async route => {
				const url = route.request().url()
				const { pathname } = new URL(url)
				if (url.includes("@tailwindcss/browser")) {
					return route.fulfill(
						{
							body: read("node_modules/@tailwindcss/browser/dist/index.global.js"),
							contentType: "text/javascript"
						}
					)
				}
				if (url.startsWith("http://bench.local/")) {
					if (pathname === "/index.html") {
						return route.fulfill({ body: html, contentType: "text/html" })
					}
					if (pathname.endsWith("/min.js") || pathname.endsWith("/click-css.js")) {
						return route.fulfill({ body: read("src/click-css.js"), contentType: "text/javascript" })
					}
					if (pathname.startsWith("/img/")) {
						return route.fulfill({ body: png, contentType: "image/png" })
					}
					if (pathname === "/favicon.ico") {
						return route.fulfill({ status: 204 })
					}
				}
				network.push(url)
				return route.abort()
			}
		)
		const page = await context.newPage()
		page.on("pageerror", error => errors.push(error.message))
		await page.goto("http://bench.local/index.html", { waitUntil: "load" })
		return { close: () => context.close(), errors, network, page }
	} catch (error) {
		await context.close()
		throw error
	}
}
/**
 * @param {string} path
 * @returns {Buffer}
 */
function read(path) {
	let body = cache.get(path)
	if (!body) {
		body = fs.readFileSync(new URL(path, root))
		cache.set(path, body)
	}
	return body
}