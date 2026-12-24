# Verification

A change builds what its request names and nothing more (no delete or undo function, migration, fallback or switch it did not ask for): a change that leaves old data behind says what a migration would touch, and builds it only when asked.

Formatting is the linter's: run the project's fixer (`npx eslint --fix <files>`, `cargo clippy --fix`, `ruff check --fix` then `ruff format`) before the type check and again after a file's last Edit, on the changed files only, never a folder; edit by hand only what it reports. A failed command's or Edit's error is read before any retry, never a guessed variant (`patch-script`, `shell-quirks` skills).

While working, run only the tests the change touches. The full check (lint, type check, a build where the change can break it, tests related to the changed files: `npx vitest related <files> --run` or the stack's equivalent) runs once when the task (or a run's last task) is done, and again only after fixing what it found. The whole suite, work merged but unchecked and slow measurements: `measure` skill.

A bug or a missed goal is found before it is fixed. A change tried without a measurement that shows one quantity wrong at its source is a guess, and guesses are not tried. After two failed fixes at one goal nobody fixes it again until a new measurement explains both failures. A hunt for a cause follows the `hunt` skill: load it before starting one.

A test states a new behaviour before the change, or guards one that works: what the user gets, at the outermost level that reaches it, one test per behaviour; never one that pins how (a private helper, call order, wording), and none for coverage. It reads nothing outside the repository and bounds no clock time. Before a test that guards a fix, or a change that can move a speed: `measure` skill.

The owner may be using the PC: every browser is headless and muted, and nothing opens a window without the owner's go. A project-wide type check, tests past one file, a browser run or a native build runs only as `node .claude/scripts/todo_claims.js run <tsc|vitest|browser|wasm> <command>`. When the owner asks to keep the PC free ("no busy", "가볍게", "조용히", "PC 쓰는 중"), the session is in light mode until lifted: load `long-runs`.
