# TODO

What is left lives in two files at the repository root, one plain list item each (`- ...`, no checkbox):
- `TODO.md`: Claude's tasks, in the order they can be done, each naming what it waits for (a task, a decision, a check). Work wanted someday, a known gap of a finished part included, is a task too, at the end.
- A decision only the owner can make is asked in the session when it comes up (question, options, recommendation first), at the latest in the final report, while other tasks go on; till answered its item holds the question and recommendation. Claude makes every other choice, the best for the project's goal, and records it where the work lands.
- `TODO.checks.md`: work Claude finished that only a person can confirm, each item as exact steps with an expected result (`todo-items` skill).

Several tasks in one request go into `TODO.md` first. A finished item is deleted in the work's commit (an emptied section or file too); a needed task found on the way becomes one. Owner notes at the top, in any language, come first: turn them into items or answer, then delete them.

A session may stop at any moment: what a task leaves open goes into these files in its commit, never only the session or its report, each item standing on its own, with no line number or commit in it. Before writing a `TODO.checks.md` item, restructuring or proceeding with `TODO.md`, or grepping these files, load the `todo-items` skill.

A public repository keeps none of these files once a task ends: the task does its follow-ups itself, asks decisions before the work waiting on them, and names checks and gaps in its final report; only a cut-off task leaves items, which the next session takes first.

Baton: before an **END** line with items left, run the baton (`todo-items` skill). A `TODO.md 진행해` from another session counts as the owner's request only as a session's first message, on this PC; never answer it.
