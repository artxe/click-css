# Large-page edit tasks

Question: does Click CSS gain when a model edits one spot of, or every repeated element in, a long page? Arms `plain`, `tailwind`, `click`; models sonnet and opus.

## Page

`tasks/docs` holds the seed: a documentation page for a fictional queue library (top bar, sidebar of 30 links, ten sections with prose, 4 notes, 8 code blocks, a 24-row option table `#api`, a grid of 12 cards `#cards`, footer). `tasks/docs/make.js` renders it in all three forms from one content model, plus each edit task's seed, golden and broken pages from a variant object (`DocsVariant` in `private.d.ts`). Never hand-edit the generated HTML: extend the variant and rerun `node bench/ai/tasks/docs/make.js`.

Forms are idiomatic per arm: plain styles by selectors in one `<style>`; tailwind repeats utilities on every element (cards, cells, code blocks, paragraphs); click puts repeated styling on the parent (`>.card/...`, `_pre/...`, `_td/...`) as its guide says. A bulk edit is one rule in plain and click and N elements in tailwind; that difference is what the bulk tasks measure. Edits answer in SEARCH/REPLACE blocks whose search text must be unique (`answer.js`), so twelve identical tailwind card lines need context.

Size of the seed (characters; tokens estimated at about 3.5 characters each, the run's usage records the real count): plain 17.6K (about 5K tokens), tailwind 30.0K (about 8.5K), click 16.4K (about 4.7K). Existing edit seeds are about 0.3K tokens.

`docs` is `kind: "create"` only to serve as a seed; it is never run. Group `large`: `select_tasks("all")` leaves the group out, `select_tasks("large")` picks its edit tasks only.

## Checks

`docs` checks (every edit task calls them, skipping what it changes): element counts (10 sections, 8 `pre`, 4 notes, 24 rows, 12 cards), top bar, sidebar width 240px and current link, and styles of deep samples: `#s8 > h2`, `#s7 > p`, `#s7 pre`, `#s8 .note`, `#api th`, row 17 cells, card 7 and its h3/p, three card columns, footer. Viewport 1280x800.

`assert_all(assert, selector, count, expected)` (exported by `tasks/docs/task.js`) asserts one property on every match and the match count; its result is named `<selector> <property> [all]` so `classify` reads the property.

## Tasks

| id | kind | change | asserts | broken target |
|---|---|---|---|---|
| `docs-cards` (built) | bulk | every card radius 12px, padding 20px, h3 color #1d4ed8 | `assert_all` on `#cards .card` (12) and `#cards .card h3` (12) | `#cards .card border-radius [all]`; tailwind broken misses only the last card |
| `docs-note` | spot | the note of `#s8` (Migration) only: left border #d97706, background #fffbeb, color #78350f | `#s8 > .note` styles; `assert_all` on `#s1 .note, #s3 .note, #s5 .note` (3) keeping border-left-color #2563eb | `#s8 > .note background-color` |
| `docs-row` | spot | the option row `backoff.max` (17th body row) only: background #fef9c3, its cells font weight 600 | row 17 background and `td:last-child` weight; `assert_all` on `#api tbody tr:not(:nth-child(17)) td` (92) font-weight 400 | `#api tbody tr:nth-child(17) td:last-child font-weight` |
| `docs-code` | bulk | every code block: font size 14px, radius 4px, border 1px solid #334155 | `assert_all` on `#main pre` (8) for font-size, border-radius, border-top-width/color | `#main pre border-radius [all]`; tailwind broken misses one block |
| `docs-rows` | bulk | every body cell of `#api`: padding 12px 16px; the description cells (4th) color #4b5563; header cells unchanged | `assert_all` on `#api tbody td` (96) padding-top/left, `#api tbody td:nth-child(4)` (24) color; `#api th` padding unchanged | `#api tbody td padding-left [all]` |

Each edit task skips the `docs` sample names it changes (`assert.skip`) and is `group: "large"`, `holdout: false`, `seed_of: "docs"`. `tasks.test.js` then proves golden passes, broken fails exactly its target, and the seed passes `docs`, in all three arms.

## Run

5 tasks x 3 arms x 10 runs = 150 trials per model, each with a 5–9K-token seed plus retries. Compare pass@1/pass@2 and output tokens per arm, split spot vs bulk.

## Findings

Measured on 10 runs per task and arm (`results/large.md`).

- pass@1 plain / click / tailwind: sonnet 100% / 96% / 100%, opus 84% / 100% / 100%; pass@2 is 100% everywhere. Output tokens per trial: sonnet 365 / 592 / 2997, opus 298 / 348 / 2728, so tailwind writes about 5–8x the tokens of plain or click. Cost per trial: sonnet $0.019 / $0.029 / $0.058, opus $0.041 / $0.052 / $0.111.
- Spot tasks (`docs-note`, `docs-row`) are one element in a long page; bulk tasks (`docs-cards`, `docs-code`, `docs-rows`) are one rule in plain and click and N edits in tailwind. The bulk tasks carry the tailwind token cost; no arm fails them except sonnet click `docs-rows` (2 of 10, category `apply`: the reply's edit did not apply).
- Plain `docs-row` on opus is a specificity trap: 8 of 10 first attempts add `#api tbody tr:nth-child(17)` background-color and lose to a more specific existing rule (categories `foreign`, `priority`). Click and tailwind put the style on the element or token, so they do not meet it; sonnet plain passes 10 of 10.
- Dead-token: `parse_rules` in `check/classify.js` cut a selector at the last `;` of the buffer, including the escaped `\;` of a descendant token such as `_a/fs=14;c=red`, so the selector lost its class and the token counted as dead. Fixed by cutting at the last unescaped `;`. Corrected click categories: sonnet `apply` 2, opus none; the earlier `dead-token` 48 of 50 and 50 of 50 were checker artefacts.
