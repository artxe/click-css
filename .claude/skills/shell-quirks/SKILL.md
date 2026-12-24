---
name: shell-quirks
description: Before running a program by path or outside the project, a PowerShell argument with `$`, `@` or commas, a junction, a CRLF file, huge output; when a search fails or an allowed command still asks.
---

# Shell quirks

- No PowerShell argument holding a variable or expression (`-Confirm:$false`, `"$x"`, `(Get-Location)`, `@(...)`, a here-string `@'...'@`): no allow rule covers it. A comma (`click:640,360`, which PowerShell splits into an array) or an `@` anywhere (`npm view @scope/name`, `pnpm up @scope/name`) sends the command to the Bash tool. A multi-line commit message is a `.tmp/` file for `git commit -F .tmp/<file>` (`-a` beside `-F` is its own flag, never `-am`). `Remove-Item -Recurse -Force` does not prompt without `-Confirm:$false`. A path cmdlet takes one path, not a comma list.
- A junction or symlink is removed by a `.tmp/` script calling Node's `fs.unlinkSync(<path>)`, which leaves its target; never `cmd /c`, `unlink`, `.Delete()` or `Remove-Item -Recurse`.
- A program installed outside the project (a browser, a JDK tool, another project's venv Python, or `gradlew.bat` of another project or its `.tmp/wt/` worktree) is never run by absolute path (no allow rule matches): `node .tmp/<name>.js`, a script that finds and spawns it.
- A program run by path: `dir/prog` with forward slashes (`.venv/Scripts/python.exe -m app`, `./scripts/build.ps1`), or in PowerShell `.\dir\prog`; never `dir\prog.exe` (the checker sees only `prog.exe`) or through `&`. A `spawnSync` with `shell: true` on Windows splits every argument at spaces, so a commit there passes `-F <file>`, never `-m "<text>"`.
- A CRLF file is edited one line per Edit, or by a `.tmp/` patch script matching `\r?\n` and `\t+`.
- A CLI's `--help` is never run bare (up to 20K characters): Grep the tool's docs for a flag, or run it and read the error.
- A Grep `-o` with `-C` cuts a line at the match: use `-n` without `-o`. A dumped page or minified file (megabyte lines) is a count first, then a `.tmp/` script writes only the needed fields to a file.
- A linter with no compact format (ESLint 9) writes `--format json --output-file .tmp/<name>.json` for a `.tmp/` script to summarise; a tool given an output file prints one summary line, never the report as well.
- Earlier parts' scratch files of a long item (`.tmp/<name>/`, hundreds) are found by a `.tmp/` script scanning named top-level folders (skipping `wt`, `claims`), never a Grep over `.tmp/` with a `glob` excluding `wt/`, which does not hold.
- `git show <rev>:<file>` prints the whole blob, even with `--output=<f>` (which writes no file): Grep `-n -A` named symbols, or a `.tmp/` script `spawnSync`s `git show` and writes it.
- A diff of long-line rule files is `git diff --no-index --word-diff=porcelain` or `--stat` first.
- When every vitest suite fails from the Bash tool with "Vitest failed to find the current suite" (the drive letter's case differs, so `vitest` loads twice), run vitest and what spawns it from the PowerShell tool.
- A venv Python re-runs the real interpreter as a child: killing it alone leaves the program running, so stop the whole process tree. On a Korean Windows, Python children get UTF-8 stdio, or printing a symbol raises.
- Headless Edge lays out no narrower than 492 px: shoot a mobile view at 520.

## Details of the shell rules

- Output and searching: PowerShell has no `wc`; never `(Get-Content <file>).Count`. Tests: `npx vitest run <files> --reporter=dot`. Count first where a Grep's hits over a source tree are unknown; ripgrep has no look-around, bound a match by `\b`. A Grep of `TODO.md` matching every item line (`^- .{0,160}`) returns 100K+ characters: list ids by `todo_ready.js --ids`, a section's lines by `offset` with `head_limit` 15, never `head_limit` 0. A script reading a page or browser tab (CDP) returns only what the next step needs. Glob's `*` matches at every depth: list a folder of saved run output by `ls <folder>`, Glob only a named basename or one subfolder path; never `git ls-files` over a source tree or `ls` of a long item's `.tmp/<name>/`. Bash `git grep` has no `head_limit`: one file or narrow folder, `-l` or `-c` when only where is needed.
- Scripts: write them with the Write tool, never to a guessed or placeholder path, in a call before the one running them; they import the project's modules where useful and hold any regex with alternation or an end anchor themselves, not from argv.
- A later Read of a file a script overwrote is taken for a repeat.
- Environment: no `set`, `export`, `$env:NAME = ...`, `NAME=value cmd` or `time cmd`: pass values as arguments or a file; a tool reading them only from the environment runs as `node --env-file=.tmp/<name>.env <its script>` (vitest: `node --env-file=.tmp/<name>.env node_modules/vitest/vitest.mjs run <files>`).
- Fixer: its re-wrapping moves `@returns` and `;` lines that `tsc` then reports, so it runs first. Reverting uncommitted fixer work fails the full check: an uncommitted formatting-only change found at session start goes through `npx eslint <file>` before any revert.
- Failed searches: after a failed Grep or Glob no variant goes out in the same parallel batch. A ripgrep glob takes one brace level: `{{a,b}/**,c}` fails with "nested alternate groups are not allowed"; write `{a,b}/**` and a call per other path. Ripgrep skips gitignored folders (a game under an engine's ignored `workspace/` is found by nothing): Grep the file paths directly or from inside that repository. A Read of the main tree's copy does not count for a worktree file.
- Web: of `gh`, the read commands only (`gh search`, `gh issue view`, `gh pr view`, `gh release view`, `gh repo view`; code: `gh search code <text> --repo <owner/name>`).
- Python runs from the project's venv where it has one (`<venv>/Scripts/python.exe -m ruff check --fix <files>`, then `-m ruff format <files>`) and opens every file with `encoding='utf-8'`.
- A `cd` outside the session's folder lasts one call: pass the folder to every command (`git -C <dir>`, `pnpm -C <dir> exec eslint <files>`; never `npx`, which runs the session's own tools and config). Search worktree files with Grep on the worktree path (or a `.tmp/` script).

## Workspace trust

`.claude/settings.json` `allow` rules apply only once this folder is trusted on the PC (`ask` and `deny` apply regardless). The VS Code extension never shows the trust dialog, so on a new PC or project folder: run `claude` once in a terminal in the folder and accept, or set `projects["<folder>"].hasTrustDialogAccepted` to `true` in `~/.claude.json` (`<folder>` the repository root as Claude Code writes it: lowercase drive letter and forward slashes, or as the folder was opened: a `claude` run from a script with an uppercase cwd needs `D:/...`, the stderr warning names the key), then start a new session. When `/permissions` lists no allow rules, or a covered command still asks, the folder is not trusted: tell the owner instead of working around it.
