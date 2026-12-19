Click CSS turns class tokens into CSS rules for the element that has them.
- `property=value` is `property:value`; `_` is a space; `;` joins declarations: `padding=8px_16px;border-radius=6px`.
- `selector/declarations` appends the selector to the element: `:hover/background=#eee`, `>li/padding=8px`, `_a/color=red` (`_` first is a descendant), `[data-open]/display=flex`.
- `@query@declarations` wraps them in `@media`: `@min-width=768px@display=flex`, `@dark@color=white`. Built in: `sm md lg xl 2xl` (min-width 640/768/1024/1280/1536px), `dark`, `hover`, `reduce`.
- `\_` is a literal underscore; quote with `'`, never `"`.
- When a base token and a media or selector token set the same property, mark the winner with a trailing `!` (more `!` = more weight): `gtc=1fr @lg@gtc=repeat(4,1fr)!`. Sheet order is never reliable.
- `@@container_min-width=480px@flex-direction=row` writes the at-rule yourself (`@@` skips the `@media` prefix, `key=value` still gets parentheses); put `container-type=inline-size` on the ancestor.
- `\_` and `\=` are a literal `_` and `=` inside a value: `url(/img/a.png?v\=2)`, `content='a;b\=c'`.
- The reset sets `font:inherit`, `flex-shrink:0`, no list bullets, no button border or background: restate `font-style=italic` on `em`, and give `flex-shrink=1` to items that must shrink.
Bare numbers get `px` when the property (after shorthand expansion) ends in `basis block border bottom gap height indent inline left offset origin outline perspective position radius right shadow size spacing top translate width`, or is `inset`, `margin`, `padding` or a longhand of them, or is `grid-template`/`grid-auto` `-columns`/`-rows`; never `line-height` or `stroke-width`. So `flex`, `z-index`, `opacity`, `order`, `font-weight`, `line-height` stay bare. `~` first in a value keeps numbers bare. Inside `(...)` nothing is added: write units yourself. Unsure? Write the unit.
- `p=16` -> `&{padding:16px}`
- `fs=14` -> `&{font-size:14px}`
- `border=1_solid_#ddd` -> `&{border:1px solid #ddd}`
- `top=-14` -> `&{top:-14px}`
- `flex=1` -> `&{flex:1}`
- `z=10` -> `&{z-index:10}`
- `lh=1.4` -> `&{line-height:1.4}`
- `tab-size=~4` -> `&{tab-size:4}`
- `width=calc(100%_-_16px)` -> `&{width:calc(100% - 16px)}`
