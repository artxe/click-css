import { spawnSync } from "node:child_process"
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"
const [ command, ...rest ] = process.argv.slice(2)
const here = fileURLToPath(new URL(".", import.meta.url))
if (command === "selftest") {
	const require = createRequire(import.meta.url)
	const vitest = join(dirname(require.resolve("vitest/package.json")), "vitest.mjs")
	const config = fileURLToPath(new URL("./vitest.config.js", import.meta.url))
	const result = spawnSync(
		process.execPath,
		[ vitest, "run", "--config", config, ...rest ],
		{ stdio: "inherit", windowsHide: true }
	)
	process.exit(result.status ?? 1)
}
if (command === "report") {
	const { values } = parseArgs(
		{
			args: rest,
			options: {
				out: { default: join(here, "REPORT.md"), type: "string" },
				results: { multiple: true, type: "string" }
			}
		}
	)
	const { write_report } = await import("./report.js")
	write_report(values.results ?? [], values.out)
	process.exit(0)
}
if (command === "run") {
	const { values } = parseArgs(
		{
			args: rest,
			options: {
				arms: { default: "plain,tailwind,click,click-noguide", type: "string" },
				concurrency: { default: "4", type: "string" },
				effort: { default: "high", type: "string" },
				guide: { default: join(here, "guides/current.md"), type: "string" },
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
	const { system_prompt, user_prompt } = await import("./arms.js")
	const { hash_text, plan_trials, run_all } = await import("./run.js")
	const { create_runner } = await import("./runner/index.js")
	const book_url = new URL("./tasks/index.js", import.meta.url).href
	/** @type {import("./runner/types.d.ts").TaskBook | null} */
	const book = await import(book_url).catch(() => null)
	if (!book) {
		process.stderr.write("tasks/index.js is not available yet\n")
		process.exit(1)
	}
	const guide = readFileSync(values.guide, "utf8")
	const arms = values.arms.split(",")
	const runner = create_runner(
		values.runner,
		{
			dir: join(here, "runs", values.name),
			effort: values.effort,
			model: values.model,
			transcript: values.transcript
		}
	)
	await runner.calibrate()
	const tasks = book.select_tasks(values.tasks)
	const specs = plan_trials({ arms, runs: Number(values.runs), tasks }).map(
		({ arm, run, task }) => {
			const seed = task.kind === "edit" ? book.seed_html(task, arm) : undefined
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
	const guide_tokens = (await runner.start(guide).send("Reply OK.")).usage.input - 16
	const results = await run_all(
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
			on_trial: (record, done, total) => process.stdout.write(`${done}/${total} ${record.key} pass1=${record.pass1} pass2=${record.pass2}\n`),
			runner,
			specs
		}
	)
	process.stdout.write(`${results.trials.length} trials in results/${values.name}.json\n`)
	process.exit(0)
}
process.stderr.write(
	`usage: pnpm bench:ai <run|report|selftest>${command ? `\n${command} is not available yet` : ""}`
)
process.exit(1)