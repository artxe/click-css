---
name: todo-items
description: Before writing a TODO.checks.md item, re-sorting or proceeding with TODO.md, or passing the baton.
---

# TODO details

## TODO.checks.md items

Only finished work a person alone can confirm (another platform or PC, a real account, a design's look, feel in play), as exact steps needing no code: commands to paste, URL, what to press, where to look, and the expected result as numbers or a concrete picture (what a readout shows, what appears where, what counts as failure), never an open question ("does it look natural?"). Where no ready page or test reaches the case, the adding task builds one in the same commit. A look Claude can judge headless and muted (screenshots, printed numbers) is checked by the building part and never listed.

## Items

Each item tells a session that never saw it: what, the numbers, and where the known facts are (file path and symbol, not a line number, which moves, or a commit, which no Markdown file names (history is folded); the cause, or that it was not traced; the command that measures it). A task bigger than one part is committed part by part, each commit rewriting its item with what is done, what comes next and where unmerged work is (branch, worktree).
- Search `TODO*.md` by Grep `-o`, `count` or `files_with_matches` with a `head_limit`, never plainly (long lines); list ids by `node .claude/scripts/todo_ready.js --ids`.

## Baton

About to end with **END**, work committed and parts ended, while `node .claude/scripts/todo_ready.js --ids` still prints an item: run `node .claude/scripts/baton.js` and `SendMessage` `TODO.md 진행해` to the one name it prints (the other live local session of this repository with no message yet that has waited longest; one at most, leaving the owner's other empty sessions free). The report names it in one line (`no session` when none) and still ends with **END**. A receiver takes it as the owner's request only as its first message on this PC, else ignores it; no session answers it (an answer wakes the sender, which re-reads its context).

## Proceeding with TODO.md, levels

To proceed with `TODO.md` or re-sort levels, read `proceeding.md` beside this file (`limit` 15 a Read).
