import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
/** @import { DocsVariant as Variant } from "../../private.d.ts" */
let out_root = fileURLToPath(new URL("../", import.meta.url))
/** @type {[string, string[]][]} */
let groups = [
	[
		"Getting started",
		[
			"Introduction",
			"Installation",
			"Quick start",
			"Project layout",
			"Editor setup",
			"Glossary"
		]
	],
	[
		"Guides",
		[
			"Configuration",
			"Queues",
			"Workers",
			"Scheduling",
			"Priorities",
			"Rate limits"
		]
	],
	[
		"Reliability",
		[
			"Retries",
			"Dead letters",
			"Idempotency",
			"Timeouts",
			"Graceful shutdown",
			"Health checks"
		]
	],
	[
		"Reference",
		[
			"API reference",
			"CLI",
			"Events",
			"Metrics",
			"Plugins",
			"Error codes"
		]
	],
	[
		"Project",
		[
			"Migration",
			"Examples",
			"FAQ",
			"Changelog",
			"Contributing",
			"License"
		]
	]
]
let anchors = {
	"API reference": "s6",
	"Configuration": "s4",
	"Examples": "s9",
	"FAQ": "s10",
	"Installation": "s2",
	"Introduction": "s1",
	"Migration": "s8",
	"Queues": "s5",
	"Quick start": "s3",
	"Retries": "s7"
}
let current = "Retries"
let sections = [
	{
		code: `import { Ferry } from "ferry"

let ferry = new Ferry({ url: "redis://localhost:6379" })
ferry.queue("mail").process(async job => {
	await send_mail(job.data.to, job.data.subject)
})`,
		id: "s1",
		note: "Ferry 3 needs Node 20 or later and a Redis server of version 6.2 or later. Older Redis versions lack the commands the scheduler relies on.",
		paras: [
			"Ferry is a small task queue for Node. It moves slow work out of the request path: a web handler adds a job to a queue and answers at once, while a worker process picks the job up a moment later and does the work in the background.",
			"Jobs live in Redis, so any number of workers on any number of machines can share one queue. A job that fails is retried with a growing delay, and a job that keeps failing ends in a dead letter queue where you can inspect it and run it again by hand.",
			"This guide walks through installing Ferry, writing a first worker, configuring queues for production, and the reference of every option. Each section stands on its own, so jump to the part you need from the menu on the left."
		],
		title: "Introduction"
	},
	{
		code: `npm install ferry
# or
pnpm add ferry`,
		id: "s2",
		paras: [
			"Install Ferry from the npm registry with the package manager your project already uses. The package ships its own type declarations, so TypeScript projects need nothing else.",
			"Ferry talks to Redis through its own small client and has no other runtime dependencies. In development a local Redis started by <code>docker run -p 6379:6379 redis</code> is enough; in production point Ferry at the managed Redis your platform offers.",
			"The command line tool installs with the package. Run <code>npx ferry --help</code> to see its commands: it lists queues, shows waiting and failed jobs, and moves dead letters back into their queue."
		],
		title: "Installation"
	},
	{
		code: `let queue = ferry.queue("thumbnails")

app.post("/upload", async (request, response) => {
	let file = await store(request.body)
	await queue.add({ file: file.id, sizes: [ 64, 256 ] })
	response.status(202).end()
})`,
		id: "s3",
		note: "A job's data is stored as JSON. Pass ids and plain values, never open connections, class instances or functions.",
		paras: [
			"A queue is named by a string and created on first use. Producers add jobs with <code>queue.add(data)</code>; the call resolves once Redis has stored the job, which takes well under a millisecond on a local network.",
			"Workers register a handler with <code>queue.process(handler)</code>. The handler receives the job and returns a promise: when it resolves the job is done, when it rejects the job is retried according to the queue's retry policy.",
			"Start producers and workers as separate processes in production. A worker that shares a process with your web server competes with it for the event loop, and a long job then delays every request that arrives meanwhile."
		],
		title: "Quick start"
	},
	{
		code: `let ferry = new Ferry({
	url: process.env.REDIS_URL,
	prefix: "shop",
	concurrency: 8,
	retry: { attempts: 5, backoff: "exponential" }
})`,
		id: "s4",
		paras: [
			"Every option has a default that suits development, so a new project starts with nothing but the Redis address. The options passed to <code>new Ferry()</code> apply to every queue; a queue can override any of them when it is created.",
			"The prefix keeps the keys of several applications apart when they share one Redis database. Choose a short, stable name: changing it later hides every job stored under the old prefix until you change it back.",
			"Concurrency sets how many jobs one worker process runs at the same time. Raise it for jobs that mostly wait on the network, and keep it low for jobs that use the processor, since those block each other anyway."
		],
		title: "Configuration"
	},
	{
		code: `let reports = ferry.queue("reports", { concurrency: 1, timeout: 120000 })
let emails = ferry.queue("emails", { concurrency: 20 })`,
		id: "s5",
		note: "Queue names are part of the Redis keys. Renaming a queue leaves its waiting jobs under the old name.",
		paras: [
			"Split work into queues by how it behaves, not by which part of the code adds it. Fast jobs that must run soon belong in their own queue, so that a burst of slow reports never holds back the password reset mails behind them.",
			"Each queue keeps its own concurrency, timeout and retry policy. A worker process can serve several queues at once; it then splits its attention between them, taking the next job from whichever queue has one waiting.",
			"Pause a queue with <code>queue.pause()</code> during a deploy or an incident. Producers can still add jobs to a paused queue; workers stop taking new ones and finish the jobs they already hold before they go idle."
		],
		title: "Queues"
	},
	{
		id: "s6",
		paras: [
			"The table lists every option of <code>new Ferry()</code> and <code>ferry.queue()</code>. Options of a queue override the options of the instance; options of a single job passed to <code>queue.add()</code> override both.",
			"Durations are in milliseconds unless the name says otherwise. Options marked as instance-only are ignored when passed to a queue or a job."
		],
		table: true,
		title: "API reference"
	},
	{
		code: `queue.process(async job => {
	let response = await fetch(job.data.url)
	if (response.status === 429) {
		throw new RetryLater(response.headers.get("retry-after") * 1000)
	}
})`,
		id: "s7",
		paras: [
			"A job whose handler throws is retried after a delay. With the default exponential backoff the first retry comes after one second, the second after two, the third after four, and so on up to the ceiling set by <code>backoff.max</code>.",
			"Throw <code>RetryLater</code> to choose the delay yourself, for example from a rate limit header. Throw <code>Fatal</code> to skip the remaining attempts: the job goes straight to the dead letter queue with the error you gave.",
			"Retries assume that running a job twice does no harm. Make handlers idempotent: check whether the mail was already sent or the row already written before doing it again, because a worker that crashes after the work but before the acknowledgement runs the job a second time."
		],
		title: "Retries"
	},
	{
		code: `// Ferry 2
queue.process(5, handler)
// Ferry 3
ferry.queue("mail", { concurrency: 5 }).process(handler)`,
		id: "s8",
		note: "Drain every queue before upgrading. Ferry 3 stores jobs in a new format and cannot read jobs written by Ferry 2.",
		paras: [
			"Ferry 3 moves concurrency from the <code>process()</code> call to the queue options, renames <code>attempts</code> to <code>retry.attempts</code>, and drops the callback form of handlers. Each change throws a clear error at start-up, so a missed one never fails silently.",
			"Upgrade one service at a time. Stop its producers, wait until its queues are empty, deploy the new version of both producers and workers, and start them again. The command <code>npx ferry drain</code> waits until every queue of a prefix is empty.",
			"Events keep their names, but their payloads now carry the whole job instead of its id. Listeners that looked the job up by id can drop that lookup and read the fields directly."
		],
		title: "Migration"
	},
	{
		cards: true,
		id: "s9",
		paras: [
			"Each example is a small, complete project in the repository's <code>examples</code> folder. Clone the repository, start Redis, and run <code>npm start</code> inside the example's folder to try it."
		],
		title: "Examples"
	},
	{
		code: `npx ferry failed mail --limit 20
npx ferry retry mail --all`,
		id: "s10",
		paras: [
			"Why does a job run twice? A worker acknowledges a job only after its handler resolves. When the worker dies in between, the job's lock expires and another worker runs it again. This is by design: Ferry prefers running a job twice to losing it.",
			"How do I see what failed? The command line tool lists the failed jobs of a queue with their last error, and moves them back into the queue once the cause is fixed. The same operations exist on the queue object for an admin page.",
			"Can I use Ferry without Redis? Not in production. For tests, pass <code>{ memory: true }</code> to <code>new Ferry()</code>: jobs then live in the process's memory, and every queue behaves the same apart from being lost on exit."
		],
		title: "FAQ"
	}
]
let options = [
	[
		"url",
		"string",
		"redis://localhost:6379",
		"Address of the Redis server. Instance-only."
	],
	[
		"prefix",
		"string",
		"ferry",
		"Prefix of every Redis key Ferry writes. Instance-only."
	],
	[
		"memory",
		"boolean",
		"false",
		"Keep jobs in memory instead of Redis, for tests. Instance-only."
	],
	[
		"concurrency",
		"number",
		"1",
		"Jobs one worker process runs at the same time."
	],
	[
		"timeout",
		"number",
		"30000",
		"Time a handler may run before the job counts as failed."
	],
	[
		"lock",
		"number",
		"60000",
		"Time a worker holds a job before another worker may take it."
	],
	[
		"priority",
		"number",
		"0",
		"Higher numbers run first among the jobs waiting in a queue."
	],
	[
		"delay",
		"number",
		"0",
		"Time to wait after adding a job before it may run."
	],
	[
		"every",
		"string",
		"none",
		"Repeat the job on a cron pattern such as 0 * * * *."
	],
	[
		"limit.max",
		"number",
		"none",
		"Most jobs the queue starts within one limit window."
	],
	[
		"limit.window",
		"number",
		"1000",
		"Length of the window that limit.max counts within."
	],
	[
		"retry.attempts",
		"number",
		"3",
		"Runs of a job before it moves to the dead letter queue."
	],
	[
		"retry.backoff",
		"string",
		"exponential",
		"Growth of the delay between retries: fixed or exponential."
	],
	[
		"retry.delay",
		"number",
		"1000",
		"Delay before the first retry."
	],
	[
		"retry.jitter",
		"number",
		"0.2",
		"Random share added to each delay so retries spread out."
	],
	[
		"backoff.min",
		"number",
		"1000",
		"Shortest delay between two retries."
	],
	[
		"backoff.max",
		"number",
		"300000",
		"Longest delay between two retries, however many runs failed."
	],
	[
		"dead.keep",
		"number",
		"1000",
		"Failed jobs kept in the dead letter queue before the oldest go."
	],
	[
		"done.keep",
		"number",
		"100",
		"Finished jobs kept for inspection before the oldest go."
	],
	[
		"events",
		"boolean",
		"true",
		"Publish job events that listeners on other machines receive."
	],
	[
		"metrics",
		"boolean",
		"false",
		"Count jobs per minute and expose them to ferry.metrics()."
	],
	[
		"shutdown",
		"number",
		"10000",
		"Time a closing worker waits for its running jobs to finish."
	],
	[
		"logger",
		"object",
		"console",
		"Object whose warn and error methods receive Ferry's messages."
	],
	[
		"serializer",
		"object",
		"JSON",
		"Object with stringify and parse used to store job data."
	]
]
let cards = [
	[
		"Image thumbnails",
		"Resizes uploaded pictures in a worker pool and stores four sizes next to the original."
	],
	[
		"Password reset mail",
		"Sends reset mails from a fast queue that never waits behind slow jobs."
	],
	[
		"Nightly reports",
		"Builds a PDF report every night on a cron pattern and mails it to the team."
	],
	[
		"Webhook delivery",
		"Posts events to customer endpoints and retries with backoff when they are down."
	],
	[
		"Video transcoding",
		"Splits long videos into chunks that several workers encode in parallel."
	],
	[
		"Search indexing",
		"Updates the search index after each write, batching changes that arrive together."
	],
	[
		"Rate-limited API",
		"Calls a partner API that allows ten requests a second, using limit.max."
	],
	[
		"Payment capture",
		"Captures card payments idempotently so a retried job never charges twice."
	],
	[
		"Data export",
		"Writes large CSV exports to storage and mails a link when the file is ready."
	],
	[
		"Cache warming",
		"Refills hot cache keys after a deploy so the first visitors do not wait."
	],
	[
		"Scheduled posts",
		"Publishes posts at the time their authors chose, using delayed jobs."
	],
	[
		"Dead letter admin",
		"A small admin page that lists failed jobs and sends them back to their queue."
	]
]
/** @type {Variant} */
let base = {
	card_pad: 16,
	card_radius: 8,
	card_title: "#111827",
	h2_weight: 700
}
/**
 * @param {string} text
 * @returns {string}
 */
function escape(text) {
	return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
}
/**
 * @param {"plain" | "tailwind" | "click"} arm
 * @param {Variant} v
 * @returns {string}
 */
function render(arm, v) {
	let tw = arm === "tailwind"
	let ck = arm === "click"
	let extra_css = ""
	if (v.note8) {
		extra_css += `\n#s8 .note { border-left-color: ${v.note8.border}; background: ${v.note8.bg}; color: ${v.note8.color}; }`
	}
	if (v.row17) {
		extra_css += `\n#api tbody tr:nth-child(17) { background: ${v.row17.bg}; }`
		extra_css += "\n#api tbody tr:nth-child(17) td { font-weight: 600; }"
		if (v.row17.last_weight) {
			extra_css += `\n#api tbody tr:nth-child(17) td:last-child { font-weight: ${v.row17.last_weight}; }`
		}
	}
	if (v.cells) {
		extra_css += `\n#api tbody td { padding: 12px ${v.cells.x}px; }`
		extra_css += `\n#api tbody td:nth-child(4) { color: ${v.cells.desc}; }`
	}
	let cell_pad = v.cells ? `px-[${v.cells.x}px] py-3` : "px-3 py-2"
	let pre_total = 0
	let head = arm === "plain"
		? `<style>
*, ::before, ::after { box-sizing: border-box; }
body { margin: 0; font-family: system-ui, sans-serif; color: #111827; background: #fff; }
a { color: inherit; text-decoration: none; }
#top { display: flex; align-items: center; justify-content: space-between; padding: 12px 24px; background: #111827; color: #fff; }
#brand { font-size: 18px; font-weight: 700; }
#topnav { display: flex; gap: 16px; }
#topnav a { font-size: 14px; color: #d1d5db; }
#layout { display: grid; grid-template-columns: 240px 1fr; }
#side { padding: 24px 16px; border-right: 1px solid #e5e7eb; background: #f9fafb; }
#side h4 { margin: 16px 0 4px; font-size: 12px; font-weight: 600; text-transform: uppercase; color: #6b7280; }
#side ul { list-style: none; margin: 0; padding: 0; }
#side a { display: block; padding: 4px 8px; border-radius: 6px; font-size: 14px; color: #374151; }
#side a[aria-current] { color: #2563eb; font-weight: 600; background: #eff6ff; }
#main { max-width: 860px; padding: 32px 48px; }
.doc { margin-bottom: 40px; }
.doc > h2 { margin: 0 0 12px; font-size: 24px; font-weight: ${v.h2_weight}; color: #111827; }
.doc > p { margin: 0 0 12px; font-size: 16px; line-height: 1.7; color: #374151; }
p > code { font-family: monospace; background: #f3f4f6; padding: 2px 4px; border-radius: 4px; font-size: 14px; }
pre { margin: 0 0 16px; padding: 16px; border-radius: ${v.code?.radius ?? 8}px;${v.code ? " border: 1px solid #334155;" : ""} background: #0f172a; color: #e2e8f0; font-family: monospace; font-size: ${v.code ? 14 : 13}px; overflow-x: auto; }
.note { margin-bottom: 16px; padding: 12px 16px; border-left: 4px solid #2563eb; background: #eff6ff; color: #1e3a8a; }
#api { width: 100%; border-collapse: collapse; font-size: 14px; }
#api th { text-align: left; font-weight: 600; background: #f9fafb; }
#api th, #api td { padding: 8px 12px; border-bottom: 1px solid #e5e7eb; }
#api td { vertical-align: top; }
#api td:first-child { font-family: monospace; color: #1d4ed8; }
#cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
.card { border: 1px solid #e5e7eb; border-radius: ${v.card_radius}px; padding: ${v.card_pad}px; background: #fff; }
.card h3 { margin: 0 0 4px; font-size: 16px; font-weight: 600; color: ${v.card_title}; }
.card p { margin: 0; font-size: 14px; line-height: 1.5; color: #6b7280; }
#foot { border-top: 1px solid #e5e7eb; padding: 24px; text-align: center; font-size: 14px; color: #6b7280; }${extra_css}
</style>`
		: tw
			? "<script src=\"https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4\"></script>"
			: "<script src=\"/min.js\"></script>"
	let tw_radius = { 12: "rounded-xl", 8: "rounded-lg" }
	let tw_pad = { 16: "p-4", 20: "p-5" }
	let lines = [
		"<!doctype html>",
		"<html>",
		"<head>",
		"<meta charset=\"utf-8\">",
		"<title>Ferry documentation</title>",
		head,
		"</head>",
		`<body${c("", "bg-white font-sans text-[#111827]", "ff=system-ui,sans-serif c=#111827")}>`,
		`<header id="top"${c("", "flex items-center justify-between bg-[#111827] px-6 py-3 text-white", "flex ai=center jc=space-between p=12_24 bgc=#111827 c=#fff")}>`,
		`\t<a id="brand" href="#"${c("", "text-lg font-bold", "fs=18 fw=700")}>Ferry</a>`,
		`\t<nav id="topnav"${c("", "flex gap-4", "flex g=16 _a/fs=14;c=#d1d5db")}>`
	]
	for (let name of [ "Docs", "API", "Examples", "Blog", "GitHub" ]) {
		lines.push(
			`\t\t<a href="#"${c("", "text-sm text-[#d1d5db]", "")}>${name}</a>`
		)
	}
	lines.push("\t</nav>", "</header>")
	lines.push(
		`<div id="layout"${c("", "grid grid-cols-[240px_1fr]", "grid gtc=240_1fr")}>`
	)
	lines.push(
		`<aside id="side"${c(
			"",
			"border-r border-[#e5e7eb] bg-[#f9fafb] px-4 py-6",
			`p=24_16 bdr=1_solid_#e5e7eb bgc=#f9fafb
	_h4/mt=16;mb=4;fs=12;fw=600;tt=uppercase;c=#6b7280
	_a/d=block;p=4_8;br=6;fs=14;c=#374151
	_a[aria-current]/c=#2563eb;fw=600;bgc=#eff6ff`
		)}>`
	)
	for (let [ group, links ] of groups) {
		lines.push(
			`\t<h4${c("", "mb-1 mt-4 text-xs font-semibold uppercase text-[#6b7280]", "")}>${group}</h4>`
		)
		lines.push("\t<ul>")
		for (let link of links) {
			let href = anchors[/** @type {keyof typeof anchors} */(link)/**/] ?? ""
			let on = link === current
			let cls = on
				? "block rounded-md bg-[#eff6ff] px-2 py-1 text-sm font-semibold text-[#2563eb]"
				: "block rounded-md px-2 py-1 text-sm text-[#374151]"
			lines.push(
				`\t\t<li><a href="#${href}"${on ? " aria-current=\"page\"" : ""}${c("", cls, "")}>${link}</a></li>`
			)
		}
		lines.push("\t</ul>")
	}
	lines.push("</aside>")
	lines.push(
		`<main id="main"${c(
			"",
			"max-w-[860px] px-12 py-8",
			`maw=860 p=32_48
	_.doc/mb=40
	_.doc>h2/fs=24;fw=${v.h2_weight};mb=12;c=#111827
	_.doc>p/fs=16;lh=1.7;c=#374151;mb=12
	_p>code/ff=monospace;bgc=#f3f4f6;p=2_4;br=4;fs=14
	_pre/bgc=#0f172a;c=#e2e8f0;p=16;br=${v.code?.radius ?? 8};fs=${v.code ? 14 : 13}${v.code ? ";bd=1_solid_#334155" : ""};ff=monospace;ox=auto;mb=16
	_.note/bdl=4_solid_#2563eb;bgc=#eff6ff;p=12_16;mb=16;c=#1e3a8a`
		)}>`
	)
	let code_cls = "rounded bg-[#f3f4f6] px-1 py-0.5 font-mono text-sm"
	for (let section of sections) {
		lines.push(
			`<section id="${section.id}"${c("doc", "doc mb-10", section.id === "s8" && v.note8 ? `doc >.note/bdl=4_solid_${v.note8.border};bgc=${v.note8.bg};c=${v.note8.color}` : "doc")}>`
		)
		lines.push(
			`\t<h2${c("", `mb-3 text-2xl ${v.h2_weight === 700 ? "font-bold" : "font-semibold"} text-[#111827]`, "")}>${section.title}</h2>`
		)
		for (let para of section.paras) {
			let text = tw ? tw_code(para, code_cls) : para
			lines.push(
				`\t<p${c("", "mb-3 text-base leading-[1.7] text-[#374151]", "")}>${text}</p>`
			)
		}
		if (section.note) {
			let spot = section.id === "s8" ? v.note8 : undefined
			let note_tw = spot
				? `note mb-4 border-l-4 border-[${spot.border}] bg-[${spot.bg}] px-4 py-3 text-[${spot.color}]`
				: "note mb-4 border-l-4 border-[#2563eb] bg-[#eff6ff] px-4 py-3 text-[#1e3a8a]"
			lines.push(
				`\t<div${c("note", note_tw, "note")}>${section.note}</div>`
			)
		}
		if (section.code) {
			pre_total += 1
			let code = v.code
			let pre_radius = code
				? pre_total === 8 && code.last_radius
					? code.last_radius
					: code.radius
				: 8
			let pre_tw = `mb-4 overflow-x-auto ${pre_radius === 4 ? "rounded" : "rounded-lg"}${code ? " border border-[#334155]" : ""} bg-[#0f172a] p-4 font-mono ${code ? "text-[14px]" : "text-[13px]"} text-[#e2e8f0]`
			lines.push(
				`\t<pre${c("", pre_tw, "")}><code>${escape(section.code)}</code></pre>`
			)
		}
		if (section.table) {
			lines.push(
				`\t<table id="api"${c(
					"",
					"w-full border-collapse text-sm",
					`w=100% fs=14
		_th/ta=left;fw=600;bgc=#f9fafb;p=8_12;bdb=1_solid_#e5e7eb
		_td/p=${v.cells ? `12_${v.cells.x}` : "8_12"};bdb=1_solid_#e5e7eb;vertical-align=top
		_td:first-child/ff=monospace;c=#1d4ed8${v.cells ? `\n\t\t_td:nth-child(4)/c=${v.cells.desc}` : ""}`
				)}>`
			)
			let th = c(
				"",
				"border-b border-[#e5e7eb] bg-[#f9fafb] px-3 py-2 text-left font-semibold",
				""
			)
			lines.push("\t\t<thead>")
			lines.push(
				`\t\t\t<tr><th${th}>Option</th><th${th}>Type</th><th${th}>Default</th><th${th}>Description</th></tr>`
			)
			lines.push("\t\t</thead>")
			lines.push("\t\t<tbody>")
			let td_base = `border-b border-[#e5e7eb] ${cell_pad} align-top`
			let desc_cls = v.cells ? ` text-[${v.cells.desc}]` : ""
			let bold = " font-semibold"
			options.forEach(
				([ name, type, value, text ], index) => {
					let hot = index === 16 && v.row17
					let weight = hot ? bold : ""
					let last_weight = hot && v.row17?.last_weight ? "" : weight
					let td = c("", `${td_base}${weight}`, "")
					let td_first = c("", `${td_base} font-mono text-[#1d4ed8]${weight}`, "")
					let td_desc = c("", `${td_base}${desc_cls}${last_weight}`, "")
					let tr = hot && v.row17
						? c(
							"",
							`bg-[${v.row17.bg}]`,
							`bgc=${v.row17.bg} _td/fw=600${v.row17.last_weight ? ` _td:last-child/fw=${v.row17.last_weight}` : ""}`
						)
						: ""
					lines.push(
						`\t\t\t<tr${tr}><td${td_first}>${name}</td><td${td}>${type}</td><td${td}>${value}</td><td${td_desc}>${text}</td></tr>`
					)
				}
			)
			lines.push("\t\t</tbody>")
			lines.push("\t</table>")
		}
		if (section.cards) {
			lines.push(
				`\t<div id="cards"${c(
					"",
					"grid grid-cols-3 gap-4",
					`grid gtc=repeat(3,1fr) g=16
		>.card/bd=1_solid_#e5e7eb;br=${v.card_radius};p=${v.card_pad};bgc=#fff
		_h3/fs=16;fw=600;mb=4;c=${v.card_title}
		_p/fs=14;lh=1.5;c=#6b7280`
				)}>`
			)
			cards.forEach(
				([ title, text ], index) => {
					let radius = index === cards.length - 1 && v.last_card_radius
						? v.last_card_radius
						: v.card_radius
					let card_cls = `card ${tw_radius[/** @type {8 | 12} */(radius)/**/]} border border-[#e5e7eb] bg-white ${tw_pad[/** @type {16 | 20} */(v.card_pad)/**/]}`
					lines.push(`\t\t<div${c("card", card_cls, "card")}>`)
					lines.push(
						`\t\t\t<h3${c("", `mb-1 text-base font-semibold text-[${v.card_title}]`, "")}>${title}</h3>`
					)
					lines.push(
						`\t\t\t<p${c("", "text-sm leading-normal text-[#6b7280]", "")}>${text}</p>`
					)
					lines.push("\t\t</div>")
				}
			)
			lines.push("\t</div>")
		}
		lines.push("</section>")
	}
	lines.push("</main>")
	lines.push("</div>")
	lines.push(
		`<footer id="foot"${c("", "border-t border-[#e5e7eb] p-6 text-center text-sm text-[#6b7280]", "bdt=1_solid_#e5e7eb p=24 ta=center fs=14 c=#6b7280")}>Ferry is released under the MIT license.</footer>`
	)
	lines.push("</body>")
	lines.push("</html>")
	return `${lines.join("\n")}\n`
	/**
	 * @param {string} plain
	 * @param {string} tailwind
	 * @param {string} click
	 * @returns {string}
	 */
	function c(plain, tailwind, click) {
		let value = tw
			? tailwind
			: ck
				? click
				: plain
		return value ? ` class="${value}"` : ""
	}
}
/**
 * @param {string} text
 * @param {string} cls
 * @returns {string}
 */
function tw_code(text, cls) {
	return text.replaceAll("<code>", `<code class="${cls}">`)
}
/**
 * @param {string} dir
 * @param {string} name
 * @param {string} text
 * @returns {void}
 */
function write(dir, name, text) {
	let folder = path.join(out_root, dir)
	fs.mkdirSync(folder, { recursive: true })
	fs.writeFileSync(path.join(folder, name), text)
}
let cards_done = {
	...base,
	card_pad: 20,
	card_radius: 12,
	card_title: "#1d4ed8"
}
/** @type {Record<string, Variant>} */
let cards_broken = {
	click: { ...cards_done, card_radius: 8 },
	plain: { ...cards_done, card_radius: 8 },
	tailwind: { ...cards_done, last_card_radius: 8 }
}
let note_done = { bg: "#fffbeb", border: "#d97706", color: "#78350f" }
let row_done = { bg: "#fef9c3" }
let cells_done = { desc: "#4b5563", x: 16 }
/** @type {Record<string, { done: Variant, broken: Record<string, Variant> }>} */
let more = {
	"docs-code": {
		broken: {
			click: { ...base, code: { radius: 8 } },
			plain: { ...base, code: { radius: 8 } },
			tailwind: { ...base, code: { last_radius: 8, radius: 4 } }
		},
		done: { ...base, code: { radius: 4 } }
	},
	"docs-note": {
		broken: {
			click: { ...base, note8: { ...note_done, bg: "#eff6ff" } },
			plain: { ...base, note8: { ...note_done, bg: "#eff6ff" } },
			tailwind: { ...base, note8: { ...note_done, bg: "#eff6ff" } }
		},
		done: { ...base, note8: note_done }
	},
	"docs-row": {
		broken: {
			click: { ...base, row17: { ...row_done, last_weight: 400 } },
			plain: { ...base, row17: { ...row_done, last_weight: 400 } },
			tailwind: { ...base, row17: { ...row_done, last_weight: 400 } }
		},
		done: { ...base, row17: row_done }
	},
	"docs-rows": {
		broken: {
			click: { ...base, cells: { ...cells_done, x: 12 } },
			plain: { ...base, cells: { ...cells_done, x: 12 } },
			tailwind: { ...base, cells: { ...cells_done, x: 12 } }
		},
		done: { ...base, cells: cells_done }
	}
}
let sizes = []
for (let arm of /** @type {const} */([ "plain", "tailwind", "click" ])/**/) {
	let golden = render(arm, base)
	write("docs", `golden.${arm}.html`, golden)
	write(
		"docs",
		`broken.${arm}.html`,
		render(arm, { ...base, h2_weight: 600 })
	)
	write("docs-cards", `seed.${arm}.html`, golden)
	write(
		"docs-cards",
		`golden.${arm}.html`,
		render(arm, cards_done)
	)
	write(
		"docs-cards",
		`broken.${arm}.html`,
		render(arm, cards_broken[arm] ?? base)
	)
	for (let [ task_id, variants ] of Object.entries(more)) {
		write(task_id, `seed.${arm}.html`, golden)
		write(
			task_id,
			`golden.${arm}.html`,
			render(arm, variants.done)
		)
		write(
			task_id,
			`broken.${arm}.html`,
			render(arm, variants.broken[arm] ?? base)
		)
	}
	sizes.push(
		`${arm} ${golden.length} chars ${golden.split("\n").length} lines`
	)
}
process.stdout.write(`${sizes.join("\n")}\n`)