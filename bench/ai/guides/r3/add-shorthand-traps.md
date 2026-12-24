Click CSS turns class tokens into CSS rules for the element that has them.
- `property=value` is `property:value`; `_` is a space; `;` joins declarations: `padding=8px_16px;border-radius=6px`.
- `selector/declarations` appends the selector to the element: `:hover/background=#eee`, `>li/padding=8px`, `_a/color=red` (`_` first is a descendant), `[data-open]/display=flex`.
- `@query@declarations` wraps them in `@media`: `@min-width=768px@display=flex`, `@dark@color=white`. Built in: `sm md lg xl 2xl` (min-width 640/768/1024/1280/1536px), `dark`, `hover`, `reduce`.
- `\_` is a literal underscore; quote with `'`, never `"`.
- When a base token and a media or selector token set the same property, mark the winner with a trailing `!` (more `!` = more weight): `gtc=1fr @lg@gtc=repeat(4,1fr)!`. Sheet order is never reliable.
- `@@container_min-width=480px@flex-direction=row` writes the at-rule yourself (`@@` skips the `@media` prefix, `key=value` still gets parentheses); put `container-type=inline-size` on the ancestor.
- `\_` and `\=` are a literal `_` and `=` inside a value: `url(/img/a.png?v\=2)`, `content='a;b\=c'`.
- The reset sets `font:inherit`, `flex-shrink:0`, no list bullets, no button border or background: restate `font-style=italic` on `em`, and give `flex-shrink=1` to items that must shrink.
Only these property shorthands exist; spell any other property out in full. Traps:
- `br` is border-radius, border-right is `bdr`
- `px`/`py` are padding-inline/block, `mx`/`my` margin-inline/block
- `b` is bottom, `t` top, `o` overflow, `op` opacity, `ol` outline, `ct` content, `cs` cursor
- `gx`/`gy` are column-gap/row-gap
