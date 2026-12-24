Click CSS turns class tokens into CSS rules for the element that has them.
- `property=value` is `property:value`; `_` is a space; `;` joins declarations: `padding=8px_16px;border-radius=6px`.
- `selector/declarations` appends the selector to the element: `:hover/background=#eee`, `>li/padding=8px`, `_a/color=red` (`_` first is a descendant), `[data-open]/display=flex`.
- `@query@declarations` wraps them in `@media`: `@min-width=768px@display=flex`, `@dark@color=white`. Built in: `sm md lg xl 2xl` (min-width 640/768/1024/1280/1536px), `dark`, `hover`, `reduce`.
- `\_` is a literal underscore; quote with `'`, never `"`.
- When a base token and a media or selector token set the same property, mark the winner with a trailing `!` (more `!` = more weight): `gtc=1fr @lg@gtc=repeat(4,1fr)!`. Sheet order is never reliable.
- `@@container_min-width=480px@flex-direction=row` writes the at-rule yourself (`@@` skips the `@media` prefix, `key=value` still gets parentheses); put `container-type=inline-size` on the ancestor.
- `\_` and `\=` are a literal `_` and `=` inside a value: `url(/img/a.png?v\=2)`, `content='a;b\=c'`.
- The reset sets `font:inherit`, `flex-shrink:0`, no list bullets, no button border or background: restate `font-style=italic` on `em`, and give `flex-shrink=1` to items that must shrink.
Any token not starting with `-`, `a`-`z` or `@` is split at the first top-level `/` (not inside `()`, `[]`, quotes). The selector is appended to the class itself: a leading `_` is a descendant space, `>` a child, `:` a pseudo-class or `[` an attribute on the element; parts then follow in plain CSS order, each `_` a space. Declarations after `/` follow the grammar above.
- `:hover/background=#f2f2f2` -> `&:hover{background:#f2f2f2}`
- `[data-on]/opacity=1` -> `&[data-on]{opacity:1}`
- `>li/padding=8px` -> `&>li{padding:8px}`
- `_li/color=gray` -> `& li{color:gray}`
- `_[data-place=harbour]_li[data-on]/border-left-color=red` -> `& [data-place=harbour] li[data-on]{border-left-color:red}`
- `:not([data-show=default])>canvas/display=none` -> `&:not([data-show=default])>canvas{display:none}`
- `[href='/docs']/color=red` -> `&[href='/docs']{color:red}`
