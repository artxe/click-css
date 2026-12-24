---
name: measure
description: Before writing a test that guards a fix, timing anything, or running the whole suite.
---

# Measure

- A test guarding a fix is shown to fail with the fix removed: one ablation run, a probe in the code (a thrown value) printing the quantity the test depends on, never repeated edit-and-rerun.
- Speed tests (time growing with the work) live in their own files, left out of the default run and the full check; a change that can move a speed runs them. Deterministic work counts (calls, bytes, nodes visited) stay with the bug tests. A slow measurement (duel, benchmark, long fuzz) runs only when the change can move it.
- A checked number is bounded on the side a regression moves it (work, time, bytes, compile or call counts at most; accuracy, a share hit at least), exact only where it is the behaviour (a result, state hash, matching pixels).
- A speed is stated by how time grows with the work, both sizes timed in turns. A speed change is shown by a ratio on one PC in turns against a base (the commit before, or a reference library's same scene): that it helps and nothing regresses, never a target reached or an absolute time. It needs no quiet PC (a loaded one is several times slower, on both sides): interleaved rounds, medians, more rounds or an A/A run when the spread is wide.
- A whole-suite run that may pass a few minutes adds `--reporter=dot --reporter=./.claude/scripts/test_progress.js`: progress is one line of `.tmp/test-progress.txt`, and `.tmp/test-durations.txt` names the slowest files at the end.
- A `TODO.md` edit is checked by `git diff --stat`, or `git diff -U0 -- TODO.md` only where changed lines are short; long item lines or the notes section: `git diff --shortstat` and a Grep `-c` of its marker.
- The whole suite runs only before a release, in the optimization run, or after a change reaching every file (shared config, dependency update, a fixer rewriting many files). The full check's other stacks: Python's `ty check` of the project's `CLAUDE.md` and `-m unittest <module>`; single tests: one file, one class, one `--tests` filter, the fuzzer of the part changed.
- A session that merges work it cannot check before stopping writes atop `TODO.md` that the full check is owed since that commit; the next session runs it first.
- A test is never written to reach a line or branch or to repeat another; coverage has no threshold and runs only when asked. Such a test is deleted, or rewritten to state the behaviour when no other does. A test catches only a regression, never an improvement.
