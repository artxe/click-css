# Guide rounds

## Round 1: g0 A/A (2026-12-18)

Guide `g0.md` (hash 4ea7be97, 252 tokens), arm `click`, 9 dev tasks x 5 runs, twice (`results/round1a.json`, `results/round1b.json`), model claude-opus-5-5, effort high, runner claude-cli.

| run | pass@1 | pass@2 | mean input | mean output | mean cost per trial (API-equivalent) |
| --- | --- | --- | --- | --- | --- |
| round1a | 45/45 | 45/45 | 643.2 | 741.2 | 0.017397 |
| round1b | 45/45 | 45/45 | 643.2 | 750.7 | 0.017588 |

Noise floor: pass@1 difference 0 of 45 trials; mean cost per trial difference 0.000191 USD (1.1%), all of it from output tokens (input is identical).

Failure classification: no failed trial in either run, so every category count is 0 and there is nothing to rank. Ranked candidate lines: none. The minimal guide already reaches the ceiling on the dev tasks (pass@1 90/90).

Decision: no line is added by round 2 forward. A variant can only be told apart from `g0` by cost: it must cut mean cost per trial by more than 0.000191 USD (input cost of its own lines included). Dev tasks give no pass@1 signal, so later rounds need harder tasks (or the hold-out tasks) to rank candidate lines.

## Round 1 rerun on the harder dev group: g0 A/A (2026-12-18)

Guide `g0.md` (hash 4ea7be97, 252 tokens), arm `click`, 8 dev tasks (`theme`, `edit-nav`, `gallery`, `grids`, `article`, `shrink`, `cq`, `files`) x 5 runs, twice (`results/round1c.json`, `results/round1d.json`), model claude-opus-5-5, effort high, runner claude-cli. Raw answers are in `runs/round1c/` and `runs/round1d/`.

| run | pass@1 | pass@2 | mean input | mean output | mean cost per trial (API-equivalent) |
| --- | --- | --- | --- | --- | --- |
| round1c | 22/40 (55%) | 36/40 | 1506.4 | 1494.8 | 0.035921 |
| round1d | 22/40 (55%) | 36/40 | 1585.2 | 1651.4 | 0.039368 |

pass@1 per task (round1c / round1d, of 5): theme 5/5, edit-nav 5/5, gallery 5/5, shrink 4/3, article 3/4, grids 0/0, files 0/0, cq 0/0.

Noise floor: pass@1 difference 0 of 40 trials; mean cost per trial difference 0.003447 USD (9.6%), from output tokens and retries (mean input also differs because the retry attempts differ). Overall pass@1 55% is inside the 50–90% band.

Failure categories of the first attempts of the 36 failed trials (both runs, from `check/classify.js`; a trial may carry several): priority 27 (files, grids, cq), dead-token 18 (grids, cq), other 7 (article, shrink, cq). `other` was read by hand from the raw answers.

Ranked candidate lines (category count times tasks spanned):
1. Priority (27 x 3 = 81): `g0` has no rule for two tokens hitting one property. Grids: the base `grid-template-columns=...` and `@lg@grid-template-columns=...` tie in weight and the sheet order is not reliable, so the media value must carry `!` (all 10 grids trials fail at 1024px). Draft: "When a base token and a media or selector token set the same property, mark the winner with a trailing `!` (more `!` = more weight): `gtc=1fr @lg@gtc=repeat(4,1fr)!`." Also covers the `files` background-image failures, where the answer put `=` and `;` in an unescaped `url(...?v=2)` / `$=` selector (read by hand: needs the escape unit `\=`).
2. Dead-token and container queries (18 x 2 = 36): the `cq` answers use `container-type` but then style the card with plain `>div/flex-direction` tokens, because `g0` never names the at-rule form. Draft: "`@@container_(min-width=400px)@flex-direction=row` writes the at-rule yourself (`@@` skips the added parentheses); put `container-type=inline-size` on the ancestor."
3. Reset consequences (other, 7 x 3 = 21): `article` loses italic on `<em>` (`font:inherit` in the reset) and `shrink` loses width because the reset makes `flex-shrink:0`. Draft: "The reset sets `font:inherit`, `flex-shrink:0`, no list bullets, no button border or background: restate `font-style=italic` on `em`, and give `flex-shrink=1` to items that must shrink."
4. Escape of `=` and `;` inside values (files; counted under priority by the classifier): `url(/img/a.png?v\=2)`, `content='a;b\=c'`. Draft: "`\_` and `\=` are a literal `_` and `=`."

Decision: `g0` is no longer at the ceiling, so round 2 can rank and screen lines on pass@1. A line must lift the pass@1 count of its tasks by more than twice the A/A difference (0) and at least 3 trials, and cost per trial must not rise by more than 0.003447 USD. Screen candidates 1 and 2 on `grids`, `cq`, `files`; candidate 3 on `article`, `shrink`.

## Round 2: forward selection (2026-12-18)

Arm `click`, model claude-opus-5-5, effort high, runner claude-cli, 3 runs per task; baseline is `g0` on 5 + 5 runs (round1c + round1d, 10 trials per task: grids 0/10, files 0/10, cq 0/10, article 7/10, shrink 7/10; mean cost per trial grids 0.0608, files 0.0525, cq 0.0800, article 0.0296, shrink 0.0233). Results in `results/r2-*.json`. Variants are cumulative: each screen adds one line to the guide kept so far.

| variant | added line (category) | guide tokens | tasks | pass@1 | pass@2 | cost per trial | decision |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `g1a` = `g0` + priority `!` | priority | 333 | grids | 3/3 | 3/3 | 0.0191 | keep (0/10 to 3/3) |
| | | | files | 0/3 | 3/3 | 0.0552 | no change on files (still `dead-token` 1, `priority` 3 by the classifier; read by hand as escape) |
| | | | cq | 0/3 | 0/3 | 0.0896 | no change on cq |
| `g1b` = `g1a` + `@@container` | dead-token / container | 412 | cq | 3/3 | 3/3 | 0.0194 | keep (0/3 to 3/3, no failure category left) |
| `g1c` = `g1a` + `\_` `\=` escape | escape | 389 | files | 2/3 then 6/8 (5 more runs) | 8/8 | 0.0328 | keep (0/10 baseline and 0/3 for `g1a` to 6/8, cost 0.0525 to 0.0328) |
| `g1d` = `g1a` + reset consequences | reset | 406 | article | 3/3 | 3/3 | 0.0232 | keep (failures 3 of 20 to 0 of 6, cost per trial down 0.005 over the two tasks, more than the A/A difference) |
| | | | shrink | 3/3 | 3/3 | 0.0202 | |

Decision: all four lines pay, none is within the noise of losing, no candidate is left. `g1.md` (hash a64d930f, 541 tokens) holds `g0` plus the four lines. Check run on all 8 dev tasks, 3 runs (`results/r2-g1.json`): pass@1 21/24 (88%, against 22/40 for `g0`), pass@2 22/24, mean cost per trial 0.0261 against 0.0376 for `g0`. The 3 failed first attempts are spread over `shrink`, `edit-nav`, `files` and `cq` (categories priority 3 over three tasks, dead-token 2, escape 1, other 1), no task has two of them, so the stop rule holds. Round 2 result: `guides/g1.md`.

## Round 3: ablation (2026-12-18)

Arm `click`, 8 dev tasks, model claude-opus-5-5, effort high, runner claude-cli. Screens use 3 runs (24 trials, `results/r3-*.json`, guides in `guides/r3/`), confirmations 5 more runs (40 trials, `results/r3c-*.json`). Baseline `g1` re-run (`r3-g1-base`): pass@1 23/24, cost per trial 0.02291, against 20/24 and 0.02486 in `r2-g1`, so the A/A noise floor is 3 of 24 trials and 0.002 USD per trial (a variant beats or loses to `g1` only past that). The 3 + 5 run `g1` baseline is 57/64 pass@1, cost 0.02395.

Additions (`g1` plus a unit of `current.md`, 3 runs; pass@1 of 24, cost per trial; `g1` 23, 0.02291): setup 20, 0.02814; built-in-conditions 23, 0.02290; conditions 22, 0.02423; custom-properties 21, 0.02440; dark-override 21, 0.02446; declarations 21, 0.02567; intro-rule 23, 0.02344; legend 24, 0.02147; media 22, 0.02423; priority-many-tokens 22, 0.02309; priority-misspelled 21, 0.02481; priority-parent-child 20, 0.02601; priority-semicolon 22, 0.02343; priority-spaces 24, 0.02198; priority-tailwind 20, 0.02600; reset 23, 0.02395; shorthand-list 22, 0.02591; shorthand-traps 24, 0.02250; toggle-attribute 19, 0.02603; units-rule 23, 0.02539; value-shorthands 22, 0.02263. Dropped without screening (no task exercises the feature): the `!!` stacking part of priority-bang, priority-value-shorthand-class, Razor `@@` doubling; escapes-and-quoting and reset-consequences are already lines of `g1`. No addition lifts pass@1 by more than twice the noise floor (6 trials); the three best, legend, priority-spaces and shorthand-traps, were confirmed at 5 more runs: legend 31/40 (cost 0.02675), priority-spaces 36/40 (0.02317), shorthand-traps 36/40 (0.02486) against 34/40 and 0.02458 for `g1`; none beats the noise floor, so all additions are dropped.

Removals (`g1` minus one line, 3 + 5 runs where confirmed; pass@1 of 64, cost per trial; `g1` 57/64, 0.02395):
- line 1 intro: 59/64, 0.0228 within noise (drop)
- line 2 `property=value`: 63/64, 0.0211 (drop)
- line 3 selector: 56/64, 0.0265, files fails 8 and cost above the floor (keep)
- line 4 `@query@`: 56/64, 0.0253 within noise (drop candidate)
- line 5 `\_` literal: 56/64, 0.0237 within noise (drop; line 8 covers `\_`)
- line 6 `!` priority: 54/64, grids fails 6 (keep)
- line 7 `@@container`: 3-run only, 19/24, cq fails 3, cost 0.03197 (keep)
- line 8 escapes: 53/64, files fails 8, cost 0.0275 (keep)
- line 9 reset consequences: 3-run only, 19/24, article fails 2 (keep)

Combined removal, 5 runs: `g2a` (minus lines 1, 2, 5; 441 tokens) 38/40, cost 0.02261; `g2b` (minus lines 1, 2, 4, 5; 344 tokens) 39/40, cost 0.02405, mean input 801 against 1272; `g1` 34/40, 0.02458. Decision: `g2b` is the final guide `guides/g2.md` (5 lines). Caveats for round 4: the dev tasks never need line 2 or 4 because the examples of the remaining lines show `property=value`, `@lg@` and `_`; the hold-out tasks decide whether the built-in condition names and the `@query@` form hold up there.

## Round 4: final (2026-12-18)

All 17 tasks (dev 8, base 6, hold-out 3), 10 runs, model claude-opus-5-5, effort high, runner claude-cli: `results/r4-g2.json` (`click` with `g2.md`), `results/r4-current.json` (`click` with `current.md`), `results/r4-others.json` (`plain`, `tailwind`, `click-noguide`); the `*-labeled.json` copies carry the arms renamed `click-g2` and `click-current` as `REPORT.md` input. Report: `REPORT.md`.

pass@1 and cost per trial: dev and base (140 trials per arm) plain 98.6% $0.014, tailwind 96.4% $0.019, `g2` 97.1% $0.022, `current` 96.4% $0.034, noguide 7.9% $0.052. Hold-out (30 trials per arm) plain 93.3%, tailwind 96.7%, `g2` 96.7% $0.041, `current` 90.0% $0.057, noguide 23.3%.

Key question: on the hold-out tasks `g2` is not worse than `current` (29/30 against 27/30, cost lower), so the dropped `property=value` and `@query@` lines cost nothing there. The only hold-out first-attempt failure of `g2` is `form` width (1 of 10), which `current` fails 3 of 10 and plain and tailwind fail too (task difficulty). The one regression is the dev task `files`: `g2` 6/10 against 10/10, all 4 failures leave the `_` of `icon_pdf.png` unescaped inside `url(...)`; g1 lines 2 (`_` is a space) and 5 (`\_` literal underscore) say it, while the retained escape line of `g2` only shows `\=`.

## Round 4 fix: g3 (2026-12-18)

`guides/g3.md` is `g2` with the example of the escape line changed to `url(/img/icon\_pdf.png?v\=2)`, so it shows `\_` inside a value. Arm `click`, task `files`, 10 runs (`results/r5-g3-files.json`): pass@1 10/10 (`g2` 6/10, `current` 10/10), pass@2 10/10. Rule: adopt at 9/10 or more; reached, no second batch needed.

Decision: `g3.md` is the final guide, copied into `rules/click-css.md`.
