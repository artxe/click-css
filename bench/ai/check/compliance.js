/**
 * @param {string} arm
 * @param {string} html
 * @returns {string[]}
 */
export function check_compliance(arm, html) {
	let text = strip(html)
	let failures = []
	let sources = script_sources(text)
	let style_blocks = [ ...text.matchAll(/<style\b([^>]*)>/gi) ].map(match => match[1] ?? "")
	let style_attribute = /<[a-z][^>]*\sstyle\s*=/i.test(text)
	if (arm === "plain") {
		if (sources.length) {
			failures.push("plain arm must not load an external script")
		}
		if (/<link\b[^>]*\brel\s*=\s*["']?stylesheet/i.test(text)) {
			failures.push("plain arm must not load an external stylesheet")
		}
		return failures
	}
	if (arm === "tailwind") {
		if (!sources.some(source => source.includes("@tailwindcss/browser"))) {
			failures.push("missing the @tailwindcss/browser script tag")
		}
		if (style_blocks.some(
			attributes => !/\btype\s*=\s*["']text\/tailwindcss["']/i.test(attributes)
		)) {
			failures.push(
				"a <style> element other than type=\"text/tailwindcss\""
			)
		}
	} else if (arm === "click" || arm === "click-noguide") {
		if (!sources.some(source => /\/(min|click-css)\.js$/.test(source))) {
			failures.push("missing the Click CSS script tag")
		}
		if (style_blocks.length) {
			failures.push("a <style> element in a Click CSS page")
		}
	} else {
		throw new Error(`unknown arm: ${arm}`)
	}
	if (style_attribute) {
		failures.push("a style attribute")
	}
	return failures
}
/**
 * @param {string} tags
 * @returns {string[]}
 */
function script_sources(tags) {
	return [
		...tags.matchAll(/<script\b[^>]*\bsrc\s*=\s*["']([^"']*)["']/gi)
	].map(match => match[1] ?? "")
}
/**
 * @param {string} html
 * @returns {string}
 */
function strip(html) {
	return html
		.replace(/<!--[\s\S]*?-->/g, "")
		.replace(
			/(<script\b[^>]*>)[\s\S]*?<\/script>/gi,
			"$1</script>"
		)
}