export const prices = {
	"claude-haiku-5-5": {
		cache_read: 0.005,
		cache_write_1h: 0.2,
		input: 0.1,
		output: 0.5
	},
	"claude-opus-5-5": { cache_read: 0.2, cache_write_1h: 8, input: 4, output: 20 },
	"claude-sonnet-5-5": { cache_read: 0.1, cache_write_1h: 4, input: 2, output: 10 }
}
/**
 * @param {string} model
 * @param {{ input: number, output: number }} usage
 * @returns {number}
 */
export function api_cost(model, { input, output }) {
	let price = price_of(model)
	return (input * price.input + output * price.output) / 1e6
}
/**
 * @param {string} model
 * @param {{ cache_read: number, cache_write: number, input: number, output: number }} usage
 * @returns {number}
 */
export function cli_cost(model, { cache_read, cache_write, input, output }) {
	let price = price_of(model)
	return (
		input * price.input
			+ cache_write * price.cache_write_1h
			+ cache_read * price.cache_read
			+ output * price.output
	) / 1e6
}
/**
 * @param {string} model
 * @returns {{ cache_read: number, cache_write_1h: number, input: number, output: number }}
 */
export function price_of(model) {
	let price = prices[/** @type {keyof typeof prices} */(model)/**/]
	if (!price) {
		throw new Error(`no price for ${model}`)
	}
	return price
}