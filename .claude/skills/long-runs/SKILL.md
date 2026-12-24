---
name: long-runs
description: Before a run that may pass 2 minutes, a background run, a server, a Monitor, any wait, or many network calls; when the owner wants the PC kept free.
---

# Long runs

- Builds and tests run in the foreground with the tool's timeout (up to 10 minutes a call). Only a server, or a command that cannot finish in 10 minutes, runs in the background (the tool's `run_in_background`); the session waits for the notice of its end before ending its turn, never by a wait of its own (`until grep`, `sleep`, `Start-Sleep`, `Wait-Process`, `ping -n`), whatever the tool's own description suggests: a wait for a condition (a server ready, a line in its log) is a script in `.tmp/` run in the background, whose end is the notice.
- A run the tool moves to the background is waited for the same way, by its notice or by one Monitor on its end, with no other tool call meanwhile (no reads of its output, no side lookups to pass the time), since each call re-reads the whole context. Stop a command with TaskStop, never by its process id (`Stop-Process`, `taskkill`). The turn ends at once on a background run's notice: no dummy Monitor, no TaskStop on a finished task, no poll.
- A heavy run (type check, tests past one file, browser, native build) goes through `node .claude/scripts/todo_claims.js run <kind> <npx|npm|pnpm|node|cargo> [args...]`, one slot table for every session on the PC; on exit 75 run the same command again (`shell_guard` refuses it otherwise).
- A subagent's foreground call past 3 minutes is moved to the background, so a timed run there is rounds under 3 minutes, one foreground call each; a test run that may pass 2 minutes starts with `run_in_background` from its first call.
- A foreground run that may pass 3 minutes (a slow test file, `tsc`, a multi-file vitest run) starts with `run_in_background` at once, the part doing its commit and merge-prep meanwhile; the main session waits for its notice alone, while a subagent arms one Monitor on its end in the same turn and never ends its turn first, since a run's notice never wakes a subagent whose turn has ended. Never `pgrep`, which cannot see Windows processes; a second copy of a timed round script never starts while one runs.
- A deferred tool (Monitor) is loaded with ToolSearch before its first call; a Monitor on a `.tmp/` wait script is armed only after the script exists, and never a second one for the same run.
- A dev server's port is checked free before it starts, and a failed start's output (`EADDRINUSE`) is read before another port is tried. A dev server a part starts is stopped with TaskStop before `git worktree remove`, which fails while the server holds the worktree. A session that ends leaves no process it started running.
- A script making many network calls gives each `fetch` an `AbortSignal.timeout`, appends each result to its output file as it goes and caps its list so a run ends under 3 minutes; its output is never read while it runs.

## The PC's load

- A session uses the whole PC: every core, either GPU (the high-performance one included) and as many local runs at once as the caps in the project's `TODO.md` head allow. Slots are shared by every session: `todo_claims.js run` waits for its slot itself (up to 9.5 minutes), so only an exit 75 after that wait is run again; a `.tmp/` script starting a browser is `run browser node .tmp/<file>.js`.
- Light mode (the owner asked to keep the PC free, until lifted): every part's brief says so; nothing loads the high-performance GPU, and local CPU and GPU work (native builds, test runs past one file, a project-wide type check, browser runs, asset generation) runs one at a time across the session and its parts, each with at most half the cores (`--maxWorkers`, `-j`, `jobs`).

## A subagent's runs

- A subagent never waits on a background run's notice or a Monitor (its turn ends and the notice never wakes it): each of its calls is a foreground call under 3 minutes (a timed run is rounds, a test run is split by file, `-t` filter or folder), and a run that cannot fit is the main session's, run in the background before or after the part, its result file named in the brief. The one exception is a server a part needs: it runs in the background, the part never waits for its notice, checks readiness with a foreground `.tmp/` script polling the port (under 3 minutes) and stops it with TaskStop.
- A server left running survives a session that dies and stops only by TaskStop or its own idle exit, where it has one; a check part's brief keeps each run under 3 minutes by naming split test files.
