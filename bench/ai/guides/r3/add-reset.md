Click CSS turns class tokens into CSS rules for the element that has them.
- `property=value` is `property:value`; `_` is a space; `;` joins declarations: `padding=8px_16px;border-radius=6px`.
- `selector/declarations` appends the selector to the element: `:hover/background=#eee`, `>li/padding=8px`, `_a/color=red` (`_` first is a descendant), `[data-open]/display=flex`.
- `@query@declarations` wraps them in `@media`: `@min-width=768px@display=flex`, `@dark@color=white`. Built in: `sm md lg xl 2xl` (min-width 640/768/1024/1280/1536px), `dark`, `hover`, `reduce`.
- `\_` is a literal underscore; quote with `'`, never `"`.
- When a base token and a media or selector token set the same property, mark the winner with a trailing `!` (more `!` = more weight): `gtc=1fr @lg@gtc=repeat(4,1fr)!`. Sheet order is never reliable.
- `@@container_min-width=480px@flex-direction=row` writes the at-rule yourself (`@@` skips the `@media` prefix, `key=value` still gets parentheses); put `container-type=inline-size` on the ancestor.
- `\_` and `\=` are a literal `_` and `=` inside a value: `url(/img/a.png?v\=2)`, `content='a;b\=c'`.
- The reset sets `font:inherit`, `flex-shrink:0`, no list bullets, no button border or background: restate `font-style=italic` on `em`, and give `flex-shrink=1` to items that must shrink.
It injects this reset before everything: `*{margin:0;padding:0;font:inherit;color:inherit}*,:after,:before{box-sizing:border-box;flex-shrink:0}html,body{height:100%;max-height:100%}ol,ul,menu,dir{list-style:none}img,svg,video,canvas,audio,iframe,embed,object{vertical-align:bottom;max-width:100%}button{background:none;border:0;cursor:pointer}b,strong{font-weight:bold}a{text-decoration:none}pre{white-space:pre-wrap}table{border-collapse:collapse;border-spacing:0}:root{-webkit-tap-highlight-color:transparent;text-size-adjust:100%;-webkit-text-size-adjust:100%;line-height:1.5;overflow-wrap:break-word;word-break:break-word;tab-size:4}`
