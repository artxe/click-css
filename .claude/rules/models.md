# Models

The main session (Opus or Fable; a Fable one hands down too) keeps the judgment: what to change, the project's rules, the edits that need them, what proves the work done. All else it can hand off, runs, commits and cleanups included, goes to a subagent on the cheapest model that does it well, even when it only waits; it checks what comes back. A wave of over five parts goes whole, ids and models only, to one `sonnet` lead (`general-purpose`) before any skill is loaded for it; before handing out fewer, load the `parts` skill.
- `haiku`: mechanical work with exact instructions, any part a command checks, a bug fix whose brief names cause, file, symbol and failing test, first-pass fact research of a fan-out.
- `sonnet`: read-only investigation of one area; the first hunt of a cause that lies in one area; scoped changes or tests, cause and fix decided; a feature whose brief fixes its files, API and tests.
- `opus`: root-cause hunts across areas or systems, or one a `sonnet` hunt failed; design; ends once proven, never also builds or fixes.
- `fable`: only what the owner names it for. No Claude model builds or polishes visual assets (textures, sprites, motion, imported models): Astra where a project's rules set it up, else ask the owner. A 3D model made in code is built by `opus` to Astra's critique.

A lookup of one or two tool calls stays in the main session. Never load `claude-api` or `update-config` there for one fact, and Read at most four shrunk images for a look check that judges no quality. Those, and the owner's images, surveys, data, policy and price questions: `parts/models.md`.

At about 100K tokens of context the main session commits what works, leaves the rest in `TODO.md` and, once its parts have ended, ends with **END**; past 50K beyond its start it starts no new part (a hook refuses it). More: `parts`, "The main session's context". A session that receives owner material pastes before its own work hands them to one `material` part with a distilled brief, records its work in `TODO.md` and, once past about 60K, leaves it to a new session.

Every Agent call names its `model` and `subagent_type: "part"` (`parts` skill). The main session edits only a line or two, or one still being decided with the owner (more, or a run of the owner's tweaks, is cut into parts before any edit); past 40K beyond its start (70K at least) nothing but `TODO*.md` and `.tmp/` (a hook refuses it): even a one-line `.claude/` edit goes to a `haiku` part with file, old and new text.

Subagents run in the foreground (`run_in_background: false`), independent ones as several Agent calls in one message; never end a turn while one works.
