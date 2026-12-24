# AI bench report

- Date: 2026-12-19
- Model: claude-sonnet-5-5, claude-opus-5-5, effort high
- Runner: claude-cli
- Guide: ccf1a645 (4059 tokens)
- Tasks: docs-code, docs-cards, docs-row, docs-rows, docs-note
- Runs per task and arm: 10
- Overhead subtracted per request: 600, 594 tokens
- Runaway trials: 0 of 300 (an attempt over 16000 output tokens)

Cost is API list price of the tokens sent and received, without caching. Cost per passed trial counts a trial that passed on either attempt.

## Arms

| arm | trials | pass@1 | 90% interval | pass@2 | input/trial | output/trial | cost/trial | cost/passed |
|---|---|---|---|---|---|---|---|---|
| plain (claude-sonnet-5-5) | 50 | 100.0% | 100.0% to 100.0% | 100.0% | 7440 | 365 | $0.019 | $0.019 |
| click (claude-sonnet-5-5) | 50 | 96.0% | 90.0% to 100.0% | 100.0% | 11702 | 592 | $0.029 | $0.029 |
| tailwind (claude-sonnet-5-5) | 50 | 100.0% | 100.0% to 100.0% | 100.0% | 14065 | 2997 | $0.058 | $0.058 |
| click (claude-opus-5-5) | 50 | 100.0% | 100.0% to 100.0% | 100.0% | 11225 | 348 | $0.052 | $0.052 |
| plain (claude-opus-5-5) | 50 | 84.0% | 76.0% to 92.0% | 100.0% | 8715 | 298 | $0.041 | $0.041 |
| tailwind (claude-opus-5-5) | 50 | 100.0% | 100.0% to 100.0% | 100.0% | 14065 | 2728 | $0.111 | $0.111 |

## pass@1 by task

| task | plain (claude-sonnet-5-5) | click (claude-sonnet-5-5) | tailwind (claude-sonnet-5-5) | click (claude-opus-5-5) | plain (claude-opus-5-5) | tailwind (claude-opus-5-5) |
|---|---|---|---|---|---|---|
| docs-code | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% |
| docs-cards | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% |
| docs-row | 100.0% | 100.0% | 100.0% | 100.0% | 20.0% | 100.0% |
| docs-rows | 100.0% | 80.0% | 100.0% | 100.0% | 100.0% | 100.0% |
| docs-note | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% |

## Click CSS failure categories

- click (claude-sonnet-5-5): apply 2
- click (claude-opus-5-5): none
