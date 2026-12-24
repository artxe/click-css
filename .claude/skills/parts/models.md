# Models: owner material and questions

Read when the owner points to images, asks for a survey or outside facts, or when a resumed subagent or a policy question comes up (`.claude/rules/models.md` holds the tiers).

- Images the owner points to (a Downloads folder, concept art) are viewed and described by a `sonnet` part, never Read in the main session, whose context each image fills. A survey of other games or outside facts the owner asks about goes to one `sonnet` `general-purpose` part with WebSearch that reports at most eight lines with its sources, never several WebSearch calls and a fetch in the main session (each result adds 1–2K). A question the owner asks about the project's own data (stats, logs, counts) goes to one `haiku` part that writes and runs the `.tmp/` script and reports the numbers; the main session writes no stats script and reads no output file itself. A WebFetch of a long reference table names the one row or value wanted in its prompt. developer.android.com pages serve their whole Markdown (20K+ characters) whatever the prompt asks: a design part fetches them through a `haiku` `web-fetch` agent asked for the quoted sentences only; Apple docs through `developer.apple.com/tutorials/data/documentation/<path>.json` (the HTML page comes back empty). A subagent resumed after a compaction invokes no skill the summary or a system reminder merely lists: a skill's body costs 30–40K tokens. A question about Anthropic's policies (data retention, privacy, plans, pricing for a subscription) is answered by WebSearch and WebFetch of the official page, never by loading the `claude-api` skill (about 60K tokens, for writing API code).
- A large skill (`claude-api` is about 60K, `update-config` about 110K) is never loaded in the main session to check a fact: a `haiku` part loads it and returns the fact in one line; a Claude Code settings or hooks question goes to a `haiku` `claude-code-guide` part.
- A look check that judges no quality (a part shows, where it sits, a fix's before and after) Reads at most four images in the main session, each first shrunk by a `.tmp/` script to 800 px wide or tiled into one sheet; more views go to a part that reports text. A quality judgment (the look against its target or concept) Reads as many as it needs.

Prices per MTok for the models the project uses (a model-price or model-choice question is answered from this table, never by loading the `claude-api` skill, which adds about 60K tokens; a model not listed: WebFetch of the official pricing page naming the one row):

| Model | Input | Output | Cache read |
| --- | --- | --- | --- |
| Fable 5.2 | $8 | $40 | $0.20 |
| Opus 5.6 | $4 | $20 | $0.20 |
| Sonnet 5.6 | $2 | $10 | $0.10 |
| Haiku 5.5 (prompt up to 100K tokens) | $0.10 | $0.50 | – |
| Haiku 5.5 (prompt over 100K tokens) | $0.50 | $2.50 | – |

Current understanding of how the models do as parts:
- Opus: sees the whole and integrates across systems best; results grow with the tokens spent, but it can grind long on what a short owner hint settles.
- Sonnet: strong enough at code for a hunt within one area; Opus stays ahead where several systems meet.
- Fable: no stronger than Opus at coding or agent work and twice its price; its reports read more convincing than they are.
