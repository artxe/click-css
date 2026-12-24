# Shell (click-css extras; where they differ from the shared `shell.md`, these hold)

- Never list `bench/ai/runs/<name>/`: its saved pages are found by Glob of a named pattern such as `states-*`.
- A `bench/ai` browser test in a `.tmp/wt/` worktree needs `node_modules/@tailwindcss/browser/dist/index.global.js` copied in from the main tree first (`check/browser.js` reads it relative to the worktree), or every tailwind test times out after 30s with pages of errors.
