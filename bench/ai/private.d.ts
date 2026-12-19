export type Answer = { html: string } | { category: "format" | "apply", message: string }
export type Asserter = {
	check<T>(
		name: string,
		message: string,
		fn: (arg: T) => { actual: string, ok: boolean },
		arg: T
	): Promise<void>,
	skip(...names: string[]): void,
	style(
		selector: string,
		expected: Record<string, Expected>,
		state?: string
	): Promise<void>
}
export type Assertion = { exists: boolean, selector: string }
	| { equals: string, property: string, selector: string }
	| { not: string, property: string, selector: string }
	| { includes: string, property: string, selector: string }
	| { max?: number, min?: number, property: string, selector: string }
export type AssertionResult = { actual: string | null, message: string, ok: boolean }
export type ClassifyFailure = { id: string, property: string }
export type ClassifyInput = {
	css: string
	failures: ClassifyFailure[]
	html: string
	plain_rates?: Record<string, number> | undefined
}
export type ClassifyResult = {
	categories: string[]
	failures: { categories: string[], id: string }[]
}
export type DocsVariant = {
	card_pad: number,
	card_radius: number,
	card_title: string,
	cells?: { desc: string, x: number },
	code?: { last_radius?: number, radius: number },
	h2_weight: number,
	last_card_radius?: number,
	note8?: { bg: string, border: string, color: string },
	row17?: { bg: string, last_weight?: number }
}
export type Expected = string
	| { includes: string }
	| { max?: number, min?: number }
	| { not: string }
export type Task = {
	broken_target: string,
	checks(
		page: import("playwright-core").Page,
		assert: Asserter
	): Promise<void>,
	group?: "base" | "dev" | "large",
	holdout: boolean,
	id: string,
	kind: "create" | "edit",
	prompt: string,
	seed_of?: string
}
export type TaskResult = { actual: string | null, message: string, name: string, ok: boolean }