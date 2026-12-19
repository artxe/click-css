# AI coding benchmark: plain CSS vs Tailwind v4 vs Click CSS

Measures how well Opus 5.5 (`claude-opus-5-5`) styles UI with each approach, and rebuilds `rules/click-css.md` by measurement. Runs only by `pnpm bench:ai`, never in `pnpm test`. Nothing here is published: the root package is `private`, and `extension/` publishes its own folder.

## Spike results (2026-12-18, `claude` CLI on the subscription)

Isolated call, run from the repository root:

```
claude -p --output-format json --model claude-opus-5-5 --system-prompt-file <file> --tools "" --safe-mode --strict-mcp-config --no-session-persistence --disable-slash-commands --setting-sources ""
```

- `--safe-mode` turns off CLAUDE.md, rules, skills, hooks, plugins and MCP, and keeps subscription auth. `--bare` also isolates but accepts only `ANTHROPIC_API_KEY` (no OAuth), so it is for the API phase at most.
- Measured: a tiny system prompt (~12 tokens) plus "Reply OK." costs 574 input tokens in total (`input_tokens + cache_creation_input_tokens + cache_read_input_tokens`). The same with `rules/click-css.md` as the system prompt: 4684. So the guide costs 4110 tokens on Opus 5.5 (not 2.5K), and the fixed overhead is about 558 tokens (env info: cwd, platform, shell).
- The same probe prompt without the isolation flags (default system prompt, project settings, CLAUDE.md): 11,681 input tokens, and with `--tools ""` the model wrote fake tool calls for 44,668 output tokens over 290 s ($0.98). Isolated: 635 input tokens, answered NONE to "quote any instruction about reply language, snake_case or tabs", no file written, `num_turns` 1.
- Prices derived from `costUSD` across two calls: Opus 5.5 input $4/M, 1h cache write $8/M, output $20/M (the CLI writes everything to the 1h cache). Check against the `claude-api` skill when building `price.js`.
- One call also billed a side call on `claude-haiku-5-5` (1231 in, 17 out). Count only `modelUsage["claude-opus-5-5"]`; record other models apart.
- Click CSS without the guide, card task: Opus wrote Tailwind arbitrary-value classes (`w-[320px] hover:bg-[#1d4ed8]`), 583 output tokens of which 204 thinking. So the no-guide arm is expected near 0%.

Overhead subtraction: each run starts with one calibration call (system "You are a terse assistant. Answer only what is asked.", user "Reply OK."); `overhead = total_input - 16`. Every trial's reported input is `total_input - overhead` per request. Arms share it, so comparisons are exact; absolute numbers carry about ±10 tokens.

## Layout (`bench/ai/`)

- `cli.js`: `pnpm bench:ai <run|report|selftest> [options]`
- `arms.js`: arm definitions (system prompt builder, script tag, compliance rules)
- `runner/index.js` (pick by name), `runner/claude-cli.js`, `runner/fake.js` (tests)
- `tasks/<id>/task.js`, `tasks/<id>/seed.<arm>.html` (edit tasks), `tasks/<id>/golden.<arm>.html` and `tasks/<id>/broken.<arm>.html` (selftest)
- `check/browser.js` (launch, routing, readiness), `check/assert.js` (computed-style assertions), `check/compliance.js`, `check/classify.js` (Click CSS failure categories)
- `answer.js`: answer text to HTML (extract or apply edit blocks)
- `price.js`, `run.js` (trial loop), `report.js`
- `guides/g0.md` (minimal guide), `guides/current.md` (copy of `rules/click-css.md` at round 0, frontmatter stripped), `guides/units.json` (unit id to text of the current guide), `guides/g<n>.md` (round variants)
- `results/<name>.json` (committed per-trial summaries), `runs/<name>/` (gitignored raw answers, HTML, raw JSON)
- `REPORT.md` (generated), `guide-rounds.md` (round log, written by the round parts)
- `test/*.test.js`, `vitest.config.js` (run by `selftest`; root `vitest.config.js` includes only `test/*.test.js`, so `pnpm test` never sees them)

Root changes: `tsconfig.json` `include` gets `bench`; `.gitignore` gets `bench/ai/runs/`; devDependencies `playwright-core` and `@tailwindcss/browser` (v4); script `"bench:ai": "node bench/ai/cli.js"`.

## Browser

`playwright-core` driving the installed Edge (`channel: "msedge"`, always present on Windows 11), falling back to `channel: "chrome"`, or `--browser <channel>`. No 150 MB Chromium download, no postinstall; computed styles do not differ between current Chromium builds for what we assert. Headless, muted, one browser, a new context per check.

Every check opens `http://bench.local/index.html` with `context.route("**/*")` serving:
- `/index.html`: the produced HTML (from memory)
- any URL ending `/min.js` or `/click-css.js`: `src/click-css.js`
- any URL containing `@tailwindcss/browser`: `node_modules/@tailwindcss/browser/dist/index.global.js`
- `/img/*`: a 1x1 PNG
- anything else: aborted, recorded as `network` in the check result

So no network at check time. Readiness: after `load`, poll every animation frame until the computed styles of all asserted elements are unchanged across two frames (max 2 s); Tailwind's browser build compiles asynchronously.

## Arms

Same user prompt for every arm. System prompts:
- `plain`: "You write HTML pages styled with plain CSS in one `<style>` element in the `<head>`. No CSS framework."
- `tailwind`: "You write HTML pages styled with Tailwind CSS v4, loaded by `<script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>` in the `<head>`. Style with utility classes only: no `style` attribute; a `<style type="text/tailwindcss">` block only for `@theme`, `@custom-variant` or `@utility`."
- `click`: "You write HTML pages styled with Click CSS, loaded by `<script src="/min.js"></script>` in the `<head>`. Style with Click CSS class tokens only: no `style` attribute and no `<style>` element." then a blank line and the guide under test.
- `click-noguide`: the `click` preamble alone.

Compliance (a failed rule fails the trial, category `compliance`): the arm's script tag present; `tailwind` and `click*`: no `style` attribute, no `<style>` except the allowed type; `plain`: no external stylesheet or script except task-required inline script. Inline `<script>` for behaviour (modal toggle) is allowed in every arm.

## Prompt and answer format

User prompt = task text + output contract.
- Create tasks: "Answer with one complete HTML document in a single ```html fenced block and nothing else."
- Edit tasks: the arm's seed page in a ```html block, the change, then: "Answer only with edit blocks, each `<<<<<<< SEARCH`, the exact current lines, `=======`, the new lines, `>>>>>>> REPLACE`." `answer.js` applies them in order; each SEARCH must match exactly once in the current text, else the trial fails with category `apply`.
- Extraction: the first ```html block; else the whole text if it starts with `<!doctype` or `<html` (case-insensitive); else category `format`.

A trial is attempt 1 plus at most one retry. Retry message: "The page fails these checks:" plus each failed assertion's message, then the same output contract (edit tasks: edits against the page as it stands after attempt 1). The trial records pass@1, pass@2, and tokens of both attempts. `format` and `apply` failures also get the retry.

## Tasks

Each `task.js` exports `{ id, kind: "create" | "edit", seed_of?, prompt, holdout, checks }`; `checks(page, assert)` runs steps (viewport, hover, focus, click, color scheme) and assertions. Prompts fix ids and structure; assertions select only by id or tag, never by class. `assert.style(selector, { prop: expected })` normalizes the expected value by applying it to a probe element in the same page (colors to `rgb()`, lengths to px). Every assertion carries a human message used for the retry.

Default viewport 1024x768. Every task is in one group: `dev` (guide rounds 1–3 and round 4), `base` (round 0 and round 4 only) or `holdout` (`holdout: true`, never in guide rounds). `--tasks dev` selects the `dev` group.

1. `card`: body bg #f3f4f6, card centered both ways in the viewport (card rect center within 2px of viewport center); `#card` width 320, bg white, radius 12, padding 24, box-shadow not `none`; `#title` 20px 700; `#price` 16px #059669; `#buy` bg #2563eb, color white, radius 8, padding 8/16; hover `#buy` bg #1d4ed8.
2. `nav`: `header#top` height 64, flex, space-between, align center; `#links` at 1024: flex row, gap 24; at 375: flex column; `#links a` color #374151, 15px; hover color #111827.
3. `form` (holdout): `label` display block, weight 600, margin-bottom 4; `input` border 1px solid #d1d5db, radius 6, padding 8/12, width = form width; focus `#email`: border-color #2563eb and outline 2px; `#submit` full width, bg #2563eb; `#error` color #dc2626, 13px, hidden until `#form` has `data-invalid` (checker sets it).
4. `gallery`: `#grid` display grid, gap 16; 3 equal tracks at 1024, 2 at 768, 1 at 375 (count `grid-template-columns` tracks); `#grid img` aspect-ratio 1, object-fit cover, radius 8; `#banner` height 160, background-image contains `/img/banner_wide.png` (exercises `\_`).
5. `states`: `#primary` hover bg #1d4ed8; focus-visible (Tab key) outline 2px solid #2563eb, offset 2; active transform not `none`; `#off` (disabled) opacity 0.5, cursor not-allowed; `#link` underline only on hover.
6. `theme`: body defines `--bg`, `--fg`, `--accent`; light: body bg #ffffff, color #111827; dark (emulated color scheme): bg #111827, color #f9fafb; `#cta` bg = var(--accent) (#2563eb light, #60a5fa dark); assert the custom property values too.
7. `modal`: `#overlay` hidden (display none) until it has `data-open`; the page's own inline script makes `#open` add `data-open` and `#close` remove it; open: `#overlay` fixed, inset 0, bg rgba(0,0,0,0.5), z-index 50, flex centering `#dialog`; `#dialog` width 480 at 1024, at most 90vw at 375, radius 12; checker clicks `#open`, asserts open, clicks `#close`, asserts hidden.
8. `table`: `th` text-align left, weight 600, bg #f9fafb; `td` padding 12/16; each `tr` border-bottom 1px solid #e5e7eb; even body rows bg #f9fafb; hover row bg #eff6ff.
9. `layout` (holdout): `#side` width 240 at 1024 and display none at 375; `#main` fills the rest (width = viewport - 240); `#head` position sticky, top 0, height 56; after scrolling 500px `#head` top stays 0.
10. `edit-card` (seed: `card` golden of the arm): add `#badge` absolute at top 12 right 12 of `#card`, bg #dc2626, white, 12px, radius 9999; `#price` becomes #dc2626; all `card` assertions except price color still pass.
11. `edit-nav` (seed: `nav` golden): link with `aria-current="page"` color #2563eb and border-bottom 2px solid; gap 32 at 1024; `nav` assertions still pass.
12. `edit-table` (holdout, seed: `table` golden): at 375 `#wrap` overflow-x auto and `table` min-width 640; `td.num` text-align right; `table` assertions still pass.

Groups of tasks 1–12: `form`, `layout`, `edit-table` are `holdout`; `theme`, `edit-nav`, `gallery` are `dev`; `card`, `nav`, `states`, `modal`, `table`, `edit-card` are `base` (`g0` passes them every time, so they rank nothing).

Hard dev tasks (13–18), each aimed at a Click CSS trap `g0` does not state, so its failures map to a unit of `guides/units.json` (target pass@1 of `g0` on the whole dev set 50–80%):

13. `grids` (priority, media order): `#stats` (4 cards) 1 column, 4 equal at 1024; `#posts` (6 cards) 1 column, 2 equal from 640, 4 equal at 1024; both gap 16, padding 16; cards padding 12, border 1px solid #e5e7eb, radius 8. Trap: media rules go into the sheet in first-seen order, so the `@lg@` token `#stats` already used sorts before `#posts`'s `@sm@` token and `sm` wins at 1024 unless the `lg` token has `!`. Check `<selector> grid-template-columns [<width>]` counts equal tracks at 1024, 768, 375 (named by the property so `classify` tags `priority`).
15. `article` (reset): `<article id="post">` with `h1#title` 32px, bold (700), margin-bottom 16; two `h2` 24px bold; `p` margin-bottom 12; `ul#points` with disc bullets, padding-left 24; `ol#steps` numbered (decimal), padding-left 24; links #2563eb underlined; `button#more` 1px solid #d1d5db border, radius 6, padding 6px 12px, background #ffffff, 14px. The prompt says "bold", "bulleted", "numbered", "underlined" as a reader would, never the property. Trap: the reset removes heading size and weight, list markers, link underline and button border; `g0` never mentions the reset. The last paragraph has one word in `<em id="stress">`, with no word about italics: the reset's `font:inherit` removes the italic of `em`. Checks: `#stress` `font-style` italic, `font-weight`, `font-size`, `list-style-type`, `text-decoration-line`, `border-top-width`/`style`/`color` of `#more`.
16. `shrink` (reset, `flex-shrink:0`): at 375, `#bar` a flex row 100% wide holding `#name` (a long product name on one line, cut with an ellipsis, takes the remaining width) and `#price` (keeps its width); `#cards` a flex row with gap 12 holding three cards of flex-basis 300px that shrink equally to fit the row. Trap: the reset gives every element `flex-shrink:0`, so `flex-basis` and `flex-grow` alone overflow. Checks at 375: `#cards` scrollWidth not above its clientWidth, the three card widths equal within 1px and below 300; `#name` right edge not past `#price` left edge, `#name` scrollWidth above clientWidth and `text-overflow` ellipsis; at 1024 cards 300 wide. `classify` tags these `other`; the round part reads them by hand (reset consequences unit).
17. `cq` (at-rule grammar, `@@container`): `#wide` 640px wide and `#narrow` 280px wide, each a container (`container-type` inline-size) holding the same card markup (`#card-a`, `#card-b`: an `img` and a text block); the card is a flex column, and a flex row with gap 16 when its container is at least 480px wide. No media query can pass it (both cards live in one viewport). Trap: `g0` states only `@query@` for `@media`; `@@container_min-width=480px@…` (no parentheses of one's own) is the form. Checks: `#wide`/`#narrow` `container-type`; `#card-a` `flex-direction` row and `column-gap` 16; `#card-b` `flex-direction` column.
18. `files` (escape): `ul#files` of three `li > a` links to `/docs/annual_report.pdf`, `/docs/q3_summary.pdf` and `/docs/notes.txt`; links to a PDF (`[href$='.pdf']`) show the background image `/img/icon_pdf.png?v=2` (no-repeat, 16px, left center, padding-left 22) and after their text ` (PDF)` by `::after`; `#files::before` shows the heading text `Shared files_2026` (a literal underscore). Trap: `_` is a space everywhere, also in `url()` and quotes, and `=` in a value needs `\=` (`g0` names `\_` only). Checks: `background-image` includes `/img/icon_pdf.png?v=2` on the first link, none on the third; `::after` `content` `" (PDF)"`; `#files::before` `content` `"Shared files_2026"`.

Acceptance of a hard task: three runs of `g0` (arm `click`) through the runner; kept when pass@1 is 0–2 of 3 and each failure has a Click CSS cause (a category other than `task`, or an `other` read by hand to one). One passing 3 of 3 is reworked once around a trap the model cannot route around, and dropped if it passes again. A plain-arm failure of the same assertion means the wording is wrong, not the guide.

Outcome (`g0`, arm `click`, 3 runs each): the `dev` group is `theme`, `edit-nav`, `gallery`, `grids`, `article`, `shrink`, `cq`, `files`. `grids` 0/3 (media order), `article` 1/3 after its rework (the `em` italic the reset removes), `cq` 0/3 (the model never writes `@@container`, `g0` names only `@query@`; it falls back to a flex-wrap hack, so every failure is a dead token), `files` 0/3 (`\=` missing in `url(...?v=2)`, `g0` names only `\_`), `shrink` 2/3 and 3/3 (the one failure was `#cards > div width`, a card not shrunk below 300 by the reset's `flex-shrink:0`). A `footer` task (parent `_a/` rules against the child's own tokens) passed 3/3 twice, the second time with two exception links, and is dropped.

Spike (`results/spike-hard.json`, `g0`, arm `click`): `grids` pass@1 0/3, pass@2 3/3, every failure `#posts` at 1024 (the predicted media order). A first `menu` task (a settings list whose special items carried ids) passed 5 of 5: the model put every rule on the parent as `>#current/…` and `>#danger/…`, whose id outweighs `>li/…`.

Raw answers: `run.js` writes each attempt's answer HTML to `runs/<name>/<task>-<arm>-<run>-<attempt>.html`, so `other` failures can be read.

Selftest (`pnpm bench:ai selftest`): for every task and arm, `golden.<arm>.html` passes every assertion and compliance; `broken.<arm>.html` (one property wrong) fails exactly the assertion it targets; edit tasks' seed passes the base task. Plus unit tests of `answer.js` (extraction, edit-block apply, mismatch) and the run loop on `runner/fake.js`.

## Runner interface

```js
/** @typedef {{ input: number, output: number, thinking: number, cache_read: number, cache_write: number, cost_reported: number, other_models: Record<string, { input: number, output: number }> }} Usage */
/** @typedef {{ text: string, usage: Usage, ms: number, raw: unknown }} Reply */
/** @typedef {{ send(user: string): Promise<Reply> }} Conversation */
/** @typedef {{ name: string, model: string, effort: string, overhead: number, calibrate(): Promise<void>, start(system: string): Conversation }} Runner */
```

`usage.input` is total prompt tokens of that request minus `overhead`.

- `claude-cli`: spawns `claude` (shell on Windows) with the flags of the spike plus `--model`, `--effort <effort>` (pinned, default `high`, recorded in results), `--max-budget-usd 1`, prompt on stdin, cwd an empty `bench/ai/runs/<name>/cwd/`, env adds `CLAUDE_CODE_MAX_OUTPUT_TOKENS=16000` (spawn env, not the shell). First `send` passes `--session-id <uuid>` and drops `--no-session-persistence`; the retry passes `--resume <uuid>` with the same flags. The build verifies by one real call each that the cap holds and that a resumed request's input is about first input + first output + feedback; if `--resume` breaks isolation, fall back to one prompt carrying the transcript (`<previous_answer>` and feedback).
- `fake`: scripted replies for tests.

## Run loop and concurrency

`pnpm bench:ai run --name <n> --runner claude-cli --arms plain,tailwind,click,click-noguide --guide guides/current.md --tasks <ids|dev|all> --runs 5 --concurrency 4`. Trials are shuffled across arms (so rate-limit slowdowns spread evenly), each conversation independent. Concurrency 4 by default; on a 429 or usage-limit error the trial waits and retries the same request (not counted). Results appended per trial to `results/<n>.json` so an interrupted run resumes by skipping done trials. Each trial record: task, arm, guide hash, run index, pass1, pass2, failed assertion ids, categories, usage per attempt, ms.

Budget of a full run (12 tasks x 4 arms x 5 runs = 240 trials, about 310 requests with retries): input about 0.8M tokens, output about 0.5M (thinking included at effort high); about $13 at API list price, about $16 as the CLI reports it (1h cache writes); about 35 min at concurrency 4. A guide screen (9 dev tasks x 1 arm x 3 runs = 27 trials) is about $1.2; a confirmation (5 runs) about $2.

## Pricing and report

`price.js`: per model `{ input, cache_write_1h, cache_read, output }` per million. Reported cost = API-equivalent: `(input * price.input + output * price.output) / 1e6` per request (no caching, so arms compare by what they send); the CLI's `costUSD` is kept as `cost_reported`.

`pnpm bench:ai report --results <files>` writes `REPORT.md` (English): header (date, model, effort, runner, guide hashes and token sizes, tasks, runs, overhead); per arm: pass@1, pass@2, mean input and output tokens per trial, mean cost per trial, cost per passed trial, 90% bootstrap interval of pass@1; per task x arm pass@1 matrix; Click arms' failure categories with counts; hold-out tasks in their own section.

## Guide rebuild protocol

Unit of change: one guide line or bullet (with its examples). `guides/units.json` splits the current guide into units: intro rule, legend, setup, reset, reset consequences, shorthand traps, shorthand list, value shorthands, declarations, units rule, custom properties, escapes and quoting, conditions, toggleAttribute, media, built-in conditions, dark override, and each Priority-and-mistakes bullet (about 24).

Minimal guide `g0.md` (syntax only, about 150 tokens):

```
Click CSS turns class tokens into CSS rules for the element that has them.
- `property=value` is `property:value`; `_` is a space; `;` joins declarations: `padding=8px_16px;border-radius=6px`.
- `selector/declarations` appends the selector to the element: `:hover/background=#eee`, `>li/padding=8px`, `_a/color=red` (`_` first is a descendant), `[data-open]/display=flex`.
- `@query@declarations` wraps them in `@media`: `@min-width=768px@display=flex`, `@dark@color=white`. Built in: `sm md lg xl 2xl` (min-width 640/768/1024/1280/1536px), `dark`, `hover`, `reduce`.
- `\_` is a literal underscore; quote with `'`, never `"`.
```

Failure classification (`check/classify.js`, Click arms): from the produced HTML, the compiled stylesheet and the failed assertions, tag each failed trial with categories:
- `foreign`: utility classes of another framework (Tailwind-shaped tokens with no `=`), `style` attribute or `<style>`
- `dead-token`: a token that compiled to no rule or to a declaration `CSS.supports` rejects (misspelled property or shorthand, space-split value)
- `unit`: a failing length whose token has a bare number on a property that gets no px, or a unit where px was added twice
- `grammar`: selector or media token compiled to an unexpected selector (wrong `/` or `@` split, `:` placement)
- `reset`: the failing property has no token at all and the reset explains the value (heading weight, list bullets, button border)
- `priority`: two rules hit the property and the wrong one wins
- `escape`: underscore, quote or `=` lost in a value
- `task`: the same assertion also fails in most `plain` trials (task wording, not the guide)
- `other`: none of the above; a part reads these by hand and names a category or a new one.

Each category maps to candidate lines: the matching unit of the current guide if one exists, else a new line drafted by the round part (one sentence plus at most one example).

Noise: round 1 runs `g0` twice (A/A, 9 dev tasks x 5 runs each). The A/A difference of pass@1 count and of mean cost per trial sets the noise floor. A variant beats its parent when, on the same tasks and run count, either pass@1 count rises by more than twice the A/A difference and at least 3 trials, or the targeted category count falls to a third or less while pass@1 does not drop; and its mean cost per trial is not higher by more than the A/A cost difference. A line kept only for cost must cut mean cost per trial by more than the A/A difference, its own input cost included (input tokens of a line are measured exactly as the input difference of the two variants). Screens use 3 runs per task; anything within the noise floor of winning is confirmed at 5 more runs before a decision. If the A/A difference exceeds 6 of 45 trials, every screen uses 5 runs and confirmations 10.

Rounds (each a TODO item; each logs variant, token size, pass@1, pass@2, cost, categories and decision in `guide-rounds.md`):
1. Round 0, baseline: all 12 tasks, 4 arms, `guides/current.md`, 5 runs; first `REPORT.md`.
2. Round 1: `g0` A/A on dev tasks; classify; ranked candidate list (category count times tasks it spans).
3. Round 2, forward: add the top candidate (or up to 3 candidates of disjoint categories, each screened as its own variant on the tasks where its category appeared), keep winners, repeat until no category has 3 or more failures in a screen or two candidates in a row fail to pay. The result is `g<n>.md`.
4. Round 3, ablation: for every unit of the current guide not in `g<n>`, screen `g<n>` plus that unit; then for every line of `g<n>`, screen `g<n>` minus that line; drop a line unless dropping worsens pass@1 or cost beyond the noise floor. Units whose feature no task exercises (Razor `@@`, `!` stacking, value-shorthand collisions) cannot pay and drop by the owner's rule.
5. Round 4, final: all 12 tasks (hold-out included), arms `plain`, `tailwind`, `click` with the final guide, `click` with `current.md`, `click-noguide`, 10 runs; `REPORT.md`. Then the final guide replaces `rules/click-css.md` body (keep the `paths` frontmatter), and `test/rules-guide.test.js` follows the guide's new shape (its shorthand-list, value-shorthand and example-count tests apply only to what the guide still holds; every remaining example still compiles to the CSS it states).