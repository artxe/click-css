export const arm_names = [ "plain", "tailwind", "click", "click-noguide" ]
const click_preamble = "You write HTML pages styled with Click CSS, loaded by `<script src=\"/min.js\"></script>` in the `<head>`. Style with Click CSS class tokens only: no `style` attribute and no `<style>` element."
export const preambles = {
	"click": click_preamble,
	"click-noguide": click_preamble,
	"plain": "You write HTML pages styled with plain CSS in one `<style>` element in the `<head>`. No CSS framework.",
	"tailwind": "You write HTML pages styled with Tailwind CSS v4, loaded by `<script src=\"https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4\"></script>` in the `<head>`. Style with utility classes only: no `style` attribute; a `<style type=\"text/tailwindcss\">` block only for `@theme`, `@custom-variant` or `@utility`."
}
/**
 * @param {string} arm
 * @param {string} [guide]
 * @returns {string}
 */
export function system_prompt(arm, guide = "") {
	const preamble = preambles[/** @type {keyof typeof preambles} */(arm)/**/]
	if (!preamble) {
		throw new Error(`unknown arm: ${arm}`)
	}
	return arm === "click" ? `${preamble}\n\n${guide}` : preamble
}
export const create_contract = "Answer with one complete HTML document in a single ```html fenced block and nothing else."
export const edit_contract = "Answer only with edit blocks, each `<<<<<<< SEARCH`, the exact current lines, `=======`, the new lines, `>>>>>>> REPLACE`."
/**
 * @param {string} failures
 * @param {boolean} edit
 * @returns {string}
 */
export function retry_prompt(failures, edit) {
	return `The page fails these checks:\n${failures}\n\n${edit ? `${edit_contract} Edits apply against the page as it stands after attempt 1.` : create_contract}`
}
/**
 * @param {string} text
 * @param {string} [seed]
 * @returns {string}
 */
export function user_prompt(text, seed) {
	return seed === undefined
		? `${text}\n\n${create_contract}`
		: `\`\`\`html\n${seed}\n\`\`\`\n\n${text}\n\n${edit_contract}`
}