declare var click: () => void
declare module "*?factory" {
	const factory: () => void
	export default factory
}
type AstNode = ReturnType<typeof import("./extension/src/helper/parse_dom.js").default>[number]
type DecorationStub = {
	hoverMessage: { value: string }
	range: { end: { offset: number }, start: { offset: number } }
}
type DisposableStub = { dispose: () => void }
type ElementStub = {
	contains: (other: ElementStub) => boolean
	getAttribute: (name: string) => string | null
	nodeType: number
	querySelectorAll: (selector: string) => ElementStub[]
}
type Instance = {
	insert: (...targets: ElementStub[]) => string
	rebuild: (theme?: string) => string
	reset: string
	via_class_change: (...names: string[]) => string
	via_insertion: (...names: string[]) => string
	via_insertion_html: (html: string) => string
}
type MutationRecordStub = { target: ElementStub }
type ProviderStub = {
	provideCompletionItems: (
		document: TextDocumentStub,
		position: { offset: number }
	) => { insertText: string | undefined }[] | undefined
}
type TextDocumentStub = {
	fileName: string
	getText: () => string
	offsetAt: (position: { offset: number }) => number
	positionAt: (offset: number) => { offset: number }
}