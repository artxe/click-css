---
name: patch-script
description: Before changing many files or a data file by a script, or after a multi-line Edit failed.
---

# Patch script

- A patch script runs twice without harm: it first checks a marker, a token of the new code, since a `from` prefixing its `to` matches again; Grep the target for the marker before writing (one already there silently skips the step). Copy `from` from a Grep of the file (Read shows a tab too many); code the fixer may re-wrap is matched after it ran, with `\s*` between tokens. Insert by `text.replace(from, () => to)` or `split`/`join`, never a `to` string, whose `$'`, `` $` `` and `$&` expand; a function replacer keeps `$1` literal, so reuse a capture as `(m, a) => ...`. Run `eslint` on the file right after.
- Before a multi-line Edit, Grep the block with `-C` for its tabs, and after the fixer Grep the text again; one that fails once is replaced at once by such a script.
- The fixer reorders top-level declarations: never cut a file by the index of text appended earlier.
- Before a bulk rename that merges two types, `npx tsc -p . --pretty false` on a one-file probe (a repo-wide failure prints a huge log).
- Before bulk-transforming a committed data file, run the tests reading it against a scratch copy; a transform they fail is reported as a decision, never applied and undone.
