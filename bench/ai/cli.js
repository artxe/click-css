import { spawnSync } from "node:child_process"
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"
let [ command, ...rest ] = process.argv.slice(2)
let here = fileURLToPath(new URL(".", import.meta.url))
if (command === "selftest") {
	let require = createRequire(import.meta.url)
	let vitest = join(
		dirname(require.resolve("vitest/package.json")),
		"vitest.mjs"
	)
	let config = fileURLToPath(new URL("./vitest.config.js", import.meta.url))
	let result = spawnSync(
		process.execPath,
		[ vitest, "run", "--config", config, ...rest ],
		{ stdio: "inherit", windowsHide: true }
	)
	process.exit(result.status ?? 1)
}
if (command === "report") {
	let { values } = parseArgs(
		{
			args: rest,
			options: {
				out: { default: join(here, "REPORT.md"), type: "string" },
				results: { multiple: true, type: "string" }
			}
		}
	)
	let { write_report } = await import("./report.js")
	write_report(values.results ?? [], values.out)
	process.exit(0)
}
if (command === "run") {
	let { values } = parseArgs(
		{
			args: rest,
			options: {
				arms: {
					default: "plain,tailwind,click,click-noguide",
					type: "string"
				},
				concurrency: { default: "4", type: "string" },
				effort: { default: "high", type: "string" },
				guide: {
					default: join(here, "guides/current.md"),
					type: "string"
				},
				model: { default: "claude-opus-5-5", type: "string" },
				name: { type: "string" },
				runner: { default: "claude-cli", type: "string" },
				runs: { default: "5", type: "string" },
				tasks: { default: "dev", type: "string" },
				transcript: { default: false, type: "boolean" }
			}
		}
	)
	if (!values.name) {
		process.stderr.write("run needs --name <name>\n")
		process.exit(1)
	}
	let { system_prompt, user_prompt } = await import("./arms.js")
	let { hash_text, plan_trials, run_all } = await import("./run.js")
	let { create_runner } = await import("./runner/index.js")
	let book_url = new URL("./tasks/index.js", import.meta.url).href
	/** @type {import("./runner/types.d.ts").TaskBook | null} */
	let book = await import(book_url).catch(() => null)
	if (!book) {
		process.stderr.write("tasks/index.js is not available yet\n")
		process.exit(1)
	}
	let guide = readFileSync(values.guide, "utf8")
	let arms = values.arms.split(",")
	let runner = create_runner(
		values.runner,
		{
			dir: join(here, "runs", values.name),
			effort: values.effort,
			model: values.model,
			transcript: values.transcript
		}
	)
	await runner.calibrate()
	let tasks = book.select_tasks(values.tasks)
	let specs = plan_trials({ arms, runs: Number(values.runs), tasks }).map(
		({ arm, run, task }) => {
			let seed = task.kind === "edit" ? book.seed_html(task, arm) : undefined
			return {
				arm,
				edit: task.kind === "edit",
				run,
				seed,
				system: system_prompt(arm, guide),
				task,
				user: user_prompt(task.prompt, seed)
			}
		}
	)
	let guide_tokens = (await runner.start(guide).send("Reply OK.")).usage.input - 16
	let results = await run_all(
		{
			answers_dir: join(here, "runs", values.name),
			check: (spec, html) => book.check_html(spec.task, spec.arm, html),
			concurrency: Number(values.concurrency),
			file: join(here, "results", `${values.name}.json`),
			meta: {
				date: new Date().toISOString()
					.slice(0, 10),
				effort: runner.effort,
				guide: { hash: hash_text(guide), tokens: guide_tokens },
				model: runner.model,
				name: values.name,
				overhead: runner.overhead,
				runner: runner.name,
				runs: Number(values.runs)
			},
			on_trial: (record, done, total) => process.stdout.write(
				`${done}/${total} ${record.key} pass1=${record.pass1} pass2=${record.pass2}\n`
			),
			runner,
			specs
		}
	)
	process.stdout.write(
		`${results.trials.length} trials in results/${values.name}.json\n`
	)
	process.exit(0)
}
process.stderr.write(
	`usage: pnpm bench:ai <run|report|selftest>${command ? `\n${command} is not available yet` : ""}`
)
process.exit(1)