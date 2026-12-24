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
	getAttribute: (name: string) => string | null
	nodeType: number
	parentNode: ElementStub | null
	querySelectorAll: (selector: string) => ElementStub[]
}
type Instance = {
	added: () => string
	insert: (...targets: ElementStub[]) => string
	rebuild: (theme?: string) => string
	reset: string
	styles: StyleStub[]
	via_class_change: (...names: string[]) => string
	via_insertion: (...names: string[]) => string
	via_insertion_html: (html: string) => string
}
type MutationRecordStub = { addedNodes: ElementStub[], target: ElementStub }
type ProviderStub = {
	provideCompletionItems: (
		document: TextDocumentStub,
		position: { offset: number }
	) => { insertText: string | undefined }[] | undefined
}
type StyleStub = {
	setAttribute: (name: string, value: string) => void
	sheet: {
		cssRules: { cssText: string }[]
		insertRule: (rule: string, index?: number) => number
	}
	textContent: string
	writes: number
}
type TextDocumentStub = {
	fileName: string
	getText: () => string
	offsetAt: (position: { offset: number }) => number
	positionAt: (offset: number) => { offset: number }
}