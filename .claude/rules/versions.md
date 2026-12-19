---
paths:
  - package.json
  - extension/package.json
  - extension/README.md
  - src/click-css.js
  - CHANGELOG.md
---

Each version number is written in several files that `test/build.test.js` compares against each other.

## Release version

1. `package.json` → `version`
2. `extension/package.json` → `version`
3. `src/click-css.js` → `style_sheet.setAttribute("click", "v<new>")`
4. `CHANGELOG.md` → a `## <new>` section
5. `pnpm build` regenerates `docs/min.js` and the extension bundle; `build.js` throws if the stamp and the root `package.json` disagree

`docs/min.js` is committed; the `.vsix` is not.

## Minimum VSCode version

All four or `build.test.js` fails:

- `extension/package.json` → `engines.vscode`: `^X.Y.Z`
- `extension/package.json` → `devDependencies["@types/vscode"]`: exact `X.Y.Z`, no range, or `tsc` accepts API the floor lacks
- `extension/package.json` → `scripts.latest`: `pnpm i @types/vscode@X.Y.Z`, which undoes the bump `pnpm up --latest` makes
- `extension/README.md` → "VS Code X.Y or newer"

## Browser floor

Raising the floor (CLAUDE.md invariants) is a breaking change; list it under **Breaking** in `CHANGELOG.md`.
