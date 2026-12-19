# AI bench report (round 4, final)

- Date: 2026-12-18
- Model: claude-opus-5-5, effort high
- Runner: claude-cli
- Guides: `g2.md` (hash 2dace0d0, 344 tokens), `guides/current.md` (hash ccf1a645, 4059 tokens)
- Tasks: 17 (8 dev, 6 base, 3 hold-out). "Dev and base" below is 14 tasks; hold-out is form, layout, edit-table
- 10 runs per task and arm, 850 trials in all
- Overhead subtracted per request: 594–595 tokens
- Runaway trials (one attempt over 16000 output tokens): 1 of 850

Cost is the API list price of the tokens sent and received, without caching. Cost per pass counts a trial that passes on its second attempt as a pass. Arm `click-g2` is `click` with `g2.md`, `click-current` is `click` with `current.md`, and `click-noguide` has no guide.

Noise floor from the A/A repeats of rounds 1–3: a difference of 3 in 24 trials (about 12 points of pass rate) and 0.002 USD per trial. Smaller differences are not read as a guide effect.

## Results per arm: dev and base tasks (14 tasks, 140 trials per arm)

| arm | trials | pass@1 | 90% interval | pass@2 | input/trial | output/trial | cost/trial | cost/pass |
|---|---|---|---|---|---|---|---|---|
| plain | 140 | 98.6% | 96.4%–100.0% | 100.0% | 374 | 625 | $0.014 | $0.014 |
| tailwind | 140 | 96.4% | 93.6%–98.6% | 100.0% | 479 | 830 | $0.019 | $0.019 |
| click-g2 | 140 | 97.1% | 95.0%–99.3% | 99.3% | 795 | 943 | $0.022 | $0.022 |
| click-current | 140 | 96.4% | 93.6%–98.6% | 100.0% | 4648 | 791 | $0.034 | $0.034 |
| click-noguide | 140 | 7.9% | 4.3%–12.1% | 30.0% | 1907 | 2231 | $0.052 | $0.174 |

## pass@1 per task (dev and base)

| task | plain | tailwind | click-g2 | click-current | click-noguide |
|---|---|---|---|---|---|
| cq | 100.0% | 100.0% | 100.0% | 90.0% | 0.0% |
| edit-nav | 100.0% | 100.0% | 100.0% | 80.0% | 100.0% |
| card | 80.0% | 100.0% | 100.0% | 100.0% | 0.0% |
| shrink | 100.0% | 100.0% | 100.0% | 100.0% | 10.0% |
| theme | 100.0% | 100.0% | 100.0% | 100.0% | 0.0% |
| files | 100.0% | 100.0% | 60.0% | 100.0% | 0.0% |
| modal | 100.0% | 100.0% | 100.0% | 90.0% | 0.0% |
| grids | 100.0% | 100.0% | 100.0% | 100.0% | 0.0% |
| states | 100.0% | 100.0% | 100.0% | 100.0% | 0.0% |
| nav | 100.0% | 100.0% | 100.0% | 100.0% | 0.0% |
| gallery | 100.0% | 100.0% | 100.0% | 100.0% | 0.0% |
| edit-card | 100.0% | 50.0% | 100.0% | 100.0% | 0.0% |
| table | 100.0% | 100.0% | 100.0% | 100.0% | 0.0% |
| article | 100.0% | 100.0% | 100.0% | 90.0% | 0.0% |

## Click CSS failure categories (dev and base, first attempts and retries together)

- click-g2: dead-token 58, escape 4
- click-current: dead-token 79, priority 2, other 1
- click-noguide: foreign 66, priority 53, dead-token 43, grammar 18, escape 8, other 7

`dead-token` also counts dead tokens the checker caught in the first attempt of trials that went on to pass, so it is larger than the number of failures.

## Hold-out tasks (form, layout, edit-table; 30 trials per arm)

The hold-out tasks were never used in rounds 1–3, where the guide was chosen.

| arm | trials | pass@1 | 90% interval | pass@2 | input/trial | output/trial | cost/trial | cost/pass |
|---|---|---|---|---|---|---|---|---|
| plain | 30 | 93.3% | 86.7%–100.0% | 100.0% | 481 | 1831 | $0.039 | $0.039 |
| tailwind | 30 | 96.7% | 90.0%–100.0% | 100.0% | 569 | 1775 | $0.038 | $0.038 |
| click-g2 | 30 | 96.7% | 90.0%–100.0% | 100.0% | 874 | 1892 | $0.041 | $0.041 |
| click-current | 30 | 90.0% | 80.0%–96.7% | 100.0% | 5065 | 1847 | $0.057 | $0.057 |
| click-noguide | 30 | 23.3% | 10.0%–36.7% | 33.3% | 3590 | 4419 | $0.103 | $0.308 |

| task | plain | tailwind | click-g2 | click-current | click-noguide |
|---|---|---|---|---|---|
| edit-table | 100.0% | 100.0% | 100.0% | 100.0% | 70.0% |
| layout | 100.0% | 100.0% | 100.0% | 100.0% | 0.0% |
| form | 80.0% | 90.0% | 90.0% | 70.0% | 0.0% |

- click-g2: dead-token 13
- click-current: dead-token 17
- click-noguide: foreign 14, priority 10, other 8, dead-token 3, grammar 1

## Reading

- `g2.md` (5 lines) is not worse than `current.md` on the hold-out tasks. pass@1 is 29/30 against 27/30, inside the noise floor (3 in 24 trials), and cost per trial is lower for `g2` ($0.041 against $0.057). On dev and base pass@1 is the same (97.1% against 96.4%) and cost is $0.022 against $0.034.
- The only first-attempt hold-out failure of `g2` is one `form` trial (the width of `#email` and `#submit`), which passed on the second attempt. `current.md` fails the same way 3 times, and plain and tailwind fail `form` too, so this is the difficulty of the task, not a guide line. No hold-out failure would have been prevented by the dropped `property=value` and `@query@` lines.
- The failures a dropped g1 line would have prevented are on the dev task `files`. `g2` scores 6/10 there, and all 4 failures leave the `_` of the file name in `url(/img/icon_pdf.png?v\=2)` unescaped (the `_` becomes a space). Lines 2 (`_` is a space) and 5 (`\_` is a literal underscore) of g1 say this directly; the escape line kept in `g2` shows only `\=`. One trial was not fixed by the retry either (pass@2 of `g2` is 99.3%).
- Fix after the round: `guides/g3.md` is `g2` with `\_` shown inside the `url()` example of the escape line. On `files` it passes 10/10 first attempts (`results/r5-g3-files.json`, 10 runs) against 6/10 for `g2`, so `g3` is the final guide and is what `rules/click-css.md` holds. The tables above are the round 4 runs with `g2`.
- `click` without a guide has pass@1 of 7.9%; with `g2.md` or `current.md` it rises to 96–97%.
- `click` with a guide costs more than plain: `g2` about 1.6 times plain (dev and base), `current` about 2.4 times.

## Round 5: guide g4

`guides/g4.md` is `g3` with the `!` line saying it counts only at the very end of a class (never before a `;`) and the container-query line saying `key=value` gets its parentheses, so none are written. g4 is adopted as the body of `rules/click-css.md`.

### Screen: g3 against g4 (claude-opus-5-5, click arm)

Tasks edit-nav, modal, cq and files, 10 runs each (40 trials per guide). g3 passes 40/40 first attempts and g4 passes 40/40.

### Per model and arm (g4 for the click arms)

Development is 14 tasks x 10 runs (140 trials per arm), hold-out is edit-table, form and layout x 10 runs (30 trials per arm). The click-noguide arm is the same as above.

| model | arm | dev pass@1 | dev pass@2 | dev cost/trial | hold-out pass@1 | hold-out pass@2 | hold-out cost/trial |
|---|---|---|---|---|---|---|---|
| opus | click | 100.0% | 100.0% | $0.022 | 100.0% | 100.0% | $0.044 |
| opus | plain | 98.6% | 100.0% | $0.014 | 93.3% | 100.0% | $0.039 |
| opus | tailwind | 96.4% | 100.0% | $0.019 | 96.7% | 100.0% | $0.038 |
| opus | click-noguide | 7.9% | 30.0% | $0.052 | 23.3% | 33.3% | $0.103 |
| sonnet | click | 95.7% | 100.0% | $0.016 | 93.3% | 100.0% | $0.030 |
| sonnet | plain | 99.3% | 100.0% | $0.008 | 100.0% | 100.0% | $0.019 |
| sonnet | tailwind | 92.1% | 100.0% | $0.012 | 100.0% | 100.0% | $0.021 |
| haiku | click | 80.0% | 87.9% | $0.003 | 83.3% | 86.7% | $0.004 |
| haiku | plain | 93.6% | 100.0% | $0.001 | 100.0% | 100.0% | $0.001 |
| haiku | tailwind | 92.9% | 99.3% | $0.001 | 100.0% | 100.0% | $0.002 |

### Reading

- On opus g4 passes every first attempt, development and hold-out (170 trials: 140 development, 30 hold-out).
- On sonnet click is level with tailwind and slightly under plain at about twice plain's cost; on haiku click is clearly below plain and tailwind (80.0% against 93.6% and 92.9% pass@1, 87.9% pass@2 against 100%). With a weaker model Click CSS can score below plain CSS, so it pays off with stronger models.

## Round 6: guide g5

`guides/g5.md` is `g4` plus a media-query line (shorthand widths, explicit `@max-width=639px@...`), the statement that `@@` is never for a media query, and the statement that `_` in a value is a space. It targets the two causes of sonnet's g4 click first-attempt failures: dead tokens from `@@` on a media query (6 of 8) and an unescaped `_` in `url(...)` (2 of 8). Full run, all 17 tasks x 10 runs per arm (170 trials per arm), results in `results/g5-sonnet.json`, `results/g5-opus.json`, `results/g5-haiku.json` (haiku g4 from `results/g4-haiku.json`), report `results/g5.md`.

| model | guide | click pass@1 | click pass@2 | click first-attempt failures | plain pass@1 | plain first-attempt failures | click output/trial | plain output/trial | click cost/trial | plain cost/trial |
|---|---|---|---|---|---|---|---|---|---|---|
| sonnet | g4 | 95.3% | 100.0% | 8 | 99.4% | 1 | 1627 | 960 | $0.0174 | $0.0101 |
| sonnet | g5 | 98.2% | 100.0% | 3 | 97.6% | 4 | 1400 | 993 | $0.0146 | $0.0105 |
| opus | g4 | 100.0% | 100.0% | 0 | 97.6% | 4 | 1124 | not recorded | $0.0237 | not recorded |
| opus | g5 | 100.0% | 100.0% | 0 | 98.8% | 2 | 997 | 825 | $0.0210 | $0.0175 |
| haiku | g4 | 80.6% | 87.6% | 33 | 94.7% | 9 | 4893 | 1530 | $0.0027 | $0.0009 |
| haiku | g5 | 92.4% | 99.4% | 13 | 98.2% | 3 | 4165 | 1591 | $0.0023 | $0.0009 |

- g5 closes the sonnet gap: click is level with plain in first attempts (3 against 4 failures of 170). No `@@` media-query dead token and no `url(...)` escape failure remains on sonnet; opus click passes every first attempt. Haiku does not close: click is still under plain.
- Click still costs about 1.4 times plain per trial on sonnet and 1.2 times on opus, from the guide's input tokens and longer output.
- Haiku g5 click rises from 80.6% to 92.4% pass@1 (33 to 13 first-attempt failures) and from 87.6% to 99.4% pass@2, but plain is at 98.2% (3 failures), so click is still 5.8 points under plain on the first attempt; development 92.9% and hold-out 90.0% against plain 97.9% and 100.0%. Click costs about 2.6 times plain per trial ($0.0023 against $0.0009) and writes about 2.6 times the output. A second attempt closes almost all of it (99.4% against 100.0%).
- Remaining sonnet click first-attempt failures, all category `priority`: `states` runs 4 and 6 (`#primary background-color [hover]`, written as `:hover/background=#1d4ed8!`; plain fails the same check in 3 of 10 runs, so the task is hard for the model rather than specific to Click CSS) and `nav` run 3 (`#links a` color, font-size and hover colour written as `_a/color=...` descendant tokens without `!`). The `states` failures, plain's included, were the check reading the hover colour while a `background` transition still ran; `check/assert.js` now waits for running transitions. The `nav` failure put the tokens on each `<a>` instead of `#links`; `guides/g5.md` now says the token goes on the element that holds the targets. Re-run of `states` and `nav` with both fixes (`results/g5-states.json`, sonnet, 10 runs per arm): plain and click pass 40 of 40 on the first attempt.
