---
paths:
  - "**/*.{html,htm,jsx,tsx,vue,svelte,astro,php,cshtml,razor}"
---

- `selector/declarations` appends the selector to the element: `:hover/background=#eee`, `>li/padding=8px`, `_a/color=red` (`_` first is a descendant), `[data-open]/display=flex`. The token goes on the element that holds the targets: `_a/color=red` on the `<nav>` styles its links, on an `<a>` it styles an `a` inside that `a` (nothing).
- Media queries: `@sm@`, `@md@`, `@lg@`, `@xl@` are `min-width` 640, 768, 1024, 1280px and `@dark@` is `prefers-color-scheme:dark`; write any other query between single `@`s as `key=value`: `@max-width=639px@display=none` (`@media` and the parentheses are added).
- When a base token and a media or selector token set the same property, mark the winner with a trailing `!` (more `!` = more weight): `gtc=1fr @lg@gtc=repeat(4,1fr)!`. Sheet order is never reliable. `!` counts only at the very end of a class, never before a `;`: give the declaration that must win its own class.
- `@@` is only for at-rules other than `@media`, never for a media query: `@@container_min-width=480px@flex-direction=row` (`key=value` gets its parentheses, so write none); put `container-type=inline-size` on the ancestor.
- In a value `_` is a space, so a literal `_` or `=` is `\_` or `\=`, in file names and URLs too: `url(/img/icon\_pdf.png?v\=2)`, `content='a;b\=c'`.
- The reset sets `font:inherit`, `flex-shrink:0`, no list bullets, no button border or background: restate `font-style=italic` on `em`, and give `flex-shrink=1` to items that must shrink.
