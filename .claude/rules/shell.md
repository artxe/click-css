# Shell commands

Claude Code asks the owner about any Bash or PowerShell command its checker cannot fully read, allow rules or not. Keep every command one plain, readable call:
- One command per call: no `;`, `&&`, `||` or `(...)`. Compare files with `git diff --no-index a b`: `--stat` first, the full diff only for a file under about 100 lines.
- No pipes and no redirection (`|`, `>`, `2>&1`): shorten output by the tool's own options (`--reporter=dot`, `git log -n 5`, never without `-n`); a script writes to a file named by an argument. `git commit` takes `-q`; check staged files by `git diff --cached --shortstat`, never `git status --short`.
- A script's long output goes to a `.tmp/` file searched with Grep. Glob and Grep a source tree with a narrow pattern, Grep with a `head_limit`; never list `.tmp/`, `node_modules/` or another large folder (`shell-quirks` skill). A Markdown file with long lines: Grep `-o`, or Read with `limit` 15.
- No shell variables, loops or `$(...)`, no inline code (`node -e`, `python -c`, heredocs): a script is an ES module written with Write to `.tmp/<file>.js`, then run by `node`; never a `.ps1`; Python only for a library only Python has. No backtick, `$` or `|` in an argument.
- A commit's parent is `<sha>~1`, never `<sha>^`.
- Temporary work only in `.tmp/` at the project root, never the scratchpad or system temp; each output gets a new file name. A subagent returns its report as text, never a file.
- Paths relative to the project; another folder by the tool's option (`git -C dir`); `cd` only relative, as its own command.
- A PowerShell argument with `$`, `@`, a comma or an expression: use the Bash tool.
- ASCII only in a command: no Hangul or symbols such as `×`; search text with the Grep tool.
- No environment variable or `time` before a command (`shell-quirks` skill).
- Web through WebFetch, not `curl` (but to localhost); GitHub by `gh` read commands, never `gh api`.
- Builds and tests run in the foreground; never wait by `sleep`, `ping` or polling; stop with TaskStop. Before a server, a run that may pass 2 minutes, a background run, a Monitor, a wait or many network calls: `long-runs` skill.
- Change files with Edit and Write, not `sed -i` or `perl -pi`; a change over many files, or a multi-line Edit that failed once: load the `patch-script` skill.
- Before running a program by its path or from outside the project, removing a junction, editing a CRLF file, or reading huge or minified output: load the `shell-quirks` skill.
