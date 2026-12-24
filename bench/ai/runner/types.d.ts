export type Attempt = {
	categories: string[]
	failed: string[]
	ms: number
	pass: boolean
	usage: Usage
}
export type CheckResult = {
	categories: string[]
	failed: { id: string, message: string }[]
	ok: boolean
}
export type ClaudeJson = {
	api_error_status?: number | null
	is_error?: boolean
	modelUsage?: ModelUsage
	result?: string
	subtype?: string
}
export type Conversation = { send(user: string): Promise<Reply> }
export type Meta = {
	date: string
	effort: string
	guide: { hash: string, tokens: number }
	model: string
	name: string
	overhead: number
	runner: string
	runs: number
}
export type ModelTrial = TrialRecord & { model: string }
export type ModelUsage = Record<string, Record<string, number>>
export type Reply = { ms: number, raw: unknown, text: string, usage: Usage }
export type Results = { meta: Meta, trials: TrialRecord[] }
export type Runner = {
	calibrate(): Promise<void>
	effort: string
	model: string
	name: string
	overhead: number
	start(system: string): Conversation
}
export type TaskBook = {
	check_html(task: TaskInfo, arm: string, html: string): Promise<CheckResult>
	seed_html(task: TaskInfo, arm: string): string
	select_tasks(selector: string): TaskInfo[]
}
export type TaskInfo = {
	holdout?: boolean
	id: string
	kind: "create" | "edit"
	prompt: string
	seed_of?: string
}
export type TrialRecord = {
	arm: string
	attempts: Attempt[]
	categories: string[]
	failed: string[]
	holdout: boolean
	key: string
	ms: number
	pass1: boolean
	pass2: boolean
	run: number
	task: string
}
export type TrialSpec = {
	arm: string
	edit: boolean
	run: number
	seed?: string | undefined
	system: string
	task: TaskInfo
	user: string
}
export type Usage = {
	cache_read: number
	cache_write: number
	cost_reported: number
	input: number
	other_models: Record<string, { input: number, output: number }>
	output: number
	thinking: number
}