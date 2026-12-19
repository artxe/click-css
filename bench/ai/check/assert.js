/** @import { Assertion, AssertionResult } from "../private.d.ts" */
/**
 * @param {{ assertions: Assertion[], max_ms: number }} options
 * @returns {Promise<{ results: AssertionResult[], settled: boolean }>}
 */
export async function evaluate_in_page({ assertions, max_ms }) {
	let start = performance.now()
	let previous = ""
	let stable = 0
	let frames = 0
	let results = measure()
	while (performance.now() - start < max_ms) {
		await new Promise(
			resolve => requestAnimationFrame(() => resolve(undefined))
		)
		frames++
		results = measure()
		let key = JSON.stringify(results.map(result => result.actual))
		let transitioning = document.getAnimations().some(
			animation => animation instanceof CSSTransition
				&& animation.playState !== "finished"
		)
		stable = key === previous && !transitioning ? stable + 1 : 0
		previous = key
		if (stable >= 2 && frames >= 4) {
			return { results, settled: true }
		}
	}
	return { results, settled: false }
	/** @returns {AssertionResult[]} */
	function measure() {
		return assertions.map(
			assertion => {
				let element = document.querySelector(assertion.selector)
				if ("exists" in assertion) {
					let found = element !== null
					return {
						actual: String(found),
						message: `${assertion.selector} should ${assertion.exists ? "exist" : "not exist"}`,
						ok: found === assertion.exists
					}
				}
				if (!element) {
					return {
						actual: null,
						message: `${assertion.selector} does not exist`,
						ok: false
					}
				}
				let actual = getComputedStyle(element).getPropertyValue(assertion.property)
					.trim()
				if ("equals" in assertion) {
					return {
						actual,
						message: `${assertion.selector} ${assertion.property} should be ${assertion.equals} but is ${actual}`,
						ok: actual === assertion.equals
					}
				}
				if ("not" in assertion) {
					return {
						actual,
						message: `${assertion.selector} ${assertion.property} should not be ${assertion.not}`,
						ok: actual !== assertion.not
					}
				}
				if ("includes" in assertion) {
					return {
						actual,
						message: `${assertion.selector} ${assertion.property} should contain ${assertion.includes} but is ${actual}`,
						ok: actual.includes(assertion.includes)
					}
				}
				let number = parseFloat(actual)
				let low = assertion.min ?? -Infinity
				let high = assertion.max ?? Infinity
				return {
					actual,
					message: `${assertion.selector} ${assertion.property} should be between ${assertion.min ?? "-inf"} and ${assertion.max ?? "inf"} but is ${actual}`,
					ok: number >= low && number <= high
				}
			}
		)
	}
}