---
name: worktree-part
description: Before working in a .claude/worktrees/ worktree or merging its branch, or when a brief names it.
---

# Worktree part

A worktree starts from the local `HEAD`'s commit (`worktree.baseRef` is `head`), without uncommitted work or `node_modules`: Node finds the main tree's up the folders, so tools run by `npx` and `node`, never `pnpm`, which installs first; a package of the repository imported by name resolves to the main tree's copy, so a change to one is checked there after the merge. The part runs `cd .claude/worktrees/<name>` first and every command from there (`./gradlew.bat ...`; never a path through `.claude/worktrees/` from the main tree, as `.claude/worktrees/<name>/gradlew.bat -p` or `node .claude/worktrees/<name>/...`, whatever its tool's description says: no allow rule matches), checks with `git log -n 1` that it holds that commit, and commits on its branch.

A part that only rewrites `TODO*.md` items finds them by Grep `-n` in the main tree and reads the worktree copy once, only the lines it edits.

Each subagent merges its own part:
1. Checks passing and work committed, it runs `git merge --no-stat <base>` in its worktree (`<base>` the branch the main tree has checked out, named in the brief). `TODO*.md` merge item by item through the `todo` driver (`.claude/scripts/todo_merge.js`; where `git config merge.todo.driver` prints nothing, `node .claude/scripts/todo_merge.js --install` first); other conflicts it resolves keeping both sides' intent. If the merge brought changes, it reruns linter, type check and its area's tests.
2. From the main tree (`cd` back by a relative path; a `.tmp/wt/` worktree without the runner: `worktree-fallback`) it runs `git merge --ff-only <its branch>`, only right after a merge-in that brought no new commit. When another part landed first, one `.tmp/` script loops step 1's merge-in and the `--ff-only` until it lands (a few tries), retrying a git lock error, printing each failed try's error, ending at once on any other ff-only error and looping only on "Not possible to fast-forward".
3. It removes its worktree (`git worktree remove <path>`), deletes its branch (`git branch -d <branch>`), releases its claim where the project claims items (`claims.md`), and reports: merged or not, and what is left. A part stopping unmerged keeps its worktree, rewrites its item on main itself (one patch script over the main tree's `TODO.md`, where kept, naming its branch and what is left, committed with only that path) and releases its claim.

A `--ff-only` refusal's error is read before any rerun; no bare ff-only call is repeated unchanged. On "Local changes would be overwritten" (another session's uncommitted main-tree `TODO*.md`, or an untracked copy of a file the branch adds: diff and remove it): if `git status --short` shows only `TODO.md` modified, skip the retry and report the branch at once; if other modified files, retry once after a merge-in and stop unmerged if it repeats (no third ff-only call); if clean, run the merge-in and merge loop script. "Not possible to fast-forward" is followed by a merge-in and the loop script.

A conflict needing a decision (two parts changing one behaviour differently) is never guessed: the part stops unmerged, naming branch and conflict, and the main session decides.
