# click-css class tokens

Style by writing CSS as tokens in the `class` attribute (`className` in JSX). Never add a `<style>` block or a CSS file for what a token can say. Only these stay in `<style>`: `@font-face`, `@keyframes`, and properties taking a dashed name (`anchor-name`, `view-transition-name`, `animation-timeline`, ...), since `--x` in a value becomes `var(--x)`.

Examples read `token` -> `CSS`; `&` is the class's own selector.

## Setup

Load once as a classic script in the `<head>` of the HTML every page starts from: `<script src="/min.js"></script>`. No `defer`, `async`, `type="module"` or `import`. Elements added later are styled as they appear.

It injects this reset before everything: `*{margin:0;padding:0;font:inherit;color:inherit}*,:after,:before{box-sizing:border-box;flex-shrink:0}html,body{height:100%;max-height:100%}ol,ul,menu,dir{list-style:none}img,svg,video,canvas,audio,iframe,embed,object{vertical-align:bottom;max-width:100%}button{background:none;border:0;cursor:pointer}b,strong{font-weight:bold}a{text-decoration:none}pre{white-space:pre-wrap}table{border-collapse:collapse;border-spacing:0}:root{-webkit-tap-highlight-color:transparent;text-size-adjust:100%;-webkit-text-size-adjust:100%;line-height:1.5;overflow-wrap:break-word;word-break:break-word;tab-size:4}`

So never restate `margin:0`, `padding:0` or `box-sizing`. Text inherits font and color: headings are neither big nor bold (`b`/`strong` are), so set `fs` and `fw`. Flex items never shrink unless given `flex-shrink=1` (or `fsk=1`). Lists have no bullets, buttons no background or border.

## Shorthands

Only these property shorthands exist; spell any other property out in full. Traps:
- `br` is border-radius, border-right is `bdr`
- `px`/`py` are padding-inline/block, `mx`/`my` margin-inline/block
- `b` is bottom, `t` top, `o` overflow, `op` opacity, `ol` outline, `ct` content, `cs` cursor
- `gx`/`gy` are column-gap/row-gap

ac align-content, ai align-items, as align-self, a animation, ar aspect-ratio, bf backdrop-filter, bg background, bgc background-color, bgi background-image, bgp background-position, bgr background-repeat, bgs background-size, bs block-size, bd border, bdb border-bottom, brbl border-bottom-left-radius, brbr border-bottom-right-radius, bdc border-color, bdi border-inline, bdl border-left, br border-radius, bdr border-right, bds border-style, bdt border-top, brtl border-top-left-radius, brtr border-top-right-radius, bdw border-width, b bottom, bsd box-shadow, c color, csm color-scheme, gx column-gap, cq container, cqn container-name, cqt container-type, ct content, cs cursor, d display, ft filter, f flex, fb flex-basis, fg flex-grow, fsk flex-shrink, ff font-family, fs font-size, fst font-style, fw font-weight, g gap, ga grid-area, gaf grid-auto-flow, gc grid-column, gr grid-row, gta grid-template-areas, gtc grid-template-columns, gtr grid-template-rows, h height, is inline-size, in inset, jc justify-content, ji justify-items, js justify-self, l left, ls letter-spacing, lh line-height, m margin, my margin-block, mb margin-bottom, mx margin-inline, ml margin-left, mr margin-right, mt margin-top, mah max-height, maw max-width, mih min-height, miw min-width, of object-fit, op opacity, od order, ol outline, o overflow, ow overflow-wrap, ox overflow-x, oy overflow-y, p padding, py padding-block, pb padding-bottom, px padding-inline, pl padding-left, pr padding-right, pt padding-top, pcc place-content, pci place-items, pcs place-self, pe pointer-events, r right, rt rotate, gy row-gap, sc scale, ta text-align, td text-decoration, to text-overflow, ts text-shadow, tt text-transform, tw text-wrap, t top, tf transform, tr transition, tl translate, us user-select, vs visibility, ws white-space, w width, wb word-break, z z-index

Value shorthands are whole classes only: `block flex grid inline inline-block none column column-reverse row row-reverse nowrap wrap wrap-reverse isolate absolute fixed relative static sticky`.

## Declarations

A token starting with `-` or `a`-`z` is declarations on the element itself. `=` is `:`, `_` is a space, `;` joins declarations in one token.
- `color=red` -> `&{color:red}`
- `margin=1px_5px` -> `&{margin:1px 5px}`
- `padding=8px;border-radius=6px` -> `&{padding:8px;border-radius:6px}`
- `bg=#000` -> `&{background:#000}`
- `in=0` -> `&{inset:0px}`
- `flex` -> `&{display:flex}`
- `column` -> `&{flex-direction:column}`
- `absolute` -> `&{position:absolute}`
- `new-prop:value` -> `&{new-prop:value}`
- `w=100%!important` -> `&{width:100%!important}`

## Units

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

## Custom properties and escapes

`--name` in a value (after `=`, `_` or `,`, outside parentheses) becomes `var(--name)`; a property starting `--` defines one. Inside parentheses write `var()` yourself.
- `background=--bgc` -> `&{background:var(--bgc)}`
- `--gap=12;padding=--gap` -> `&{--gap:12px;padding:var(--gap)}`
- `height=calc(100vh_-_var(--header-height))` -> `&{height:calc(100vh - var(--header-height))}`
- `background-image=url(/img/hero\_bg.png?v\=2)` -> `&{background-image:url(/img/hero_bg.png?v=2)}`
- `content='a'` -> `&{content:'a'}`

`\_` and `\=` are a literal `_` and `=`. Quote with `'`, never `"` (it ends the HTML attribute; `&quot;` if unavoidable). An unclosed `(`, `[`, `{`, quote or trailing `\` makes the whole token silently skipped.

## Conditions: `selector/declarations`

Any token not starting with `-`, `a`-`z` or `@` is split at the first top-level `/` (not inside `()`, `[]`, quotes). The selector is appended to the class itself: a leading `_` is a descendant space, `>` a child, `:` a pseudo-class or `[` an attribute on the element; parts then follow in plain CSS order, each `_` a space. Declarations after `/` follow the grammar above.
- `:hover/background=#f2f2f2` -> `&:hover{background:#f2f2f2}`
- `[data-on]/opacity=1` -> `&[data-on]{opacity:1}`
- `>li/padding=8px` -> `&>li{padding:8px}`
- `_li/color=gray` -> `& li{color:gray}`
- `_[data-place=harbour]_li[data-on]/border-left-color=red` -> `& [data-place=harbour] li[data-on]{border-left-color:red}`
- `:not([data-show=default])>canvas/display=none` -> `&:not([data-show=default])>canvas{display:none}`
- `[href='/docs']/color=red` -> `&[href='/docs']{color:red}`

Put a state on the element and the styled part in the token: `el.toggleAttribute("data-on", bool)`. Never `setAttribute("data-on", false)`: the attribute stays, so `[data-on]` still matches.

## Media and at-rules: `@query@declarations`

`key=value` becomes `(key:value)`, `&` is ` and `, `,` separates a list. After the second `@` goes declarations or a `selector/declarations` condition. `@@` writes the at-rule yourself (`@supports`, `@container`, `@layer`) without adding parentheses for `key=value`; in Razor double every `@`.

Built-in conditions: `sm md lg xl 2xl hover landscape portrait coarse fine dark reduce`.
- `@sm@padding=24px` -> `@media (min-width:640px){&{padding:24px}}`
- `@dark@c=white` -> `@media (prefers-color-scheme:dark){&{color:white}}`
- `@max-width=600px@flex-direction=column` -> `@media (max-width:600px){&{flex-direction:column}}`
- `@sm,print@display=none` -> `@media (min-width:640px),print{&{display:none}}`
- `@md@:hover/color=red` -> `@media (min-width:768px){&:hover{color:red}}`
- `@@supports_display=grid@display=grid` -> `@supports (display:grid){&{display:grid}}`

Dark mode follows the OS; to override, `localStorage.setItem("THEME", "DARK")` (or `"LIGHT"`) then `window.click()`. Any other value follows the OS.

## Priority and mistakes

- Trailing `!` adds `[class]` weight, stackable: `width=100px!!` -> `[class][class]&{width:100px}`. Order in the sheet is never reliable: when a parent's selector token and the child's own token (or two media tokens) hit one property, mark the winner with `!`.
- A misspelled property or value compiles to nothing visible and warns nowhere; check names against CSS.
- Spaces split tokens, even in `calc()`: write `1px_5px` and `calc(100%_-_16px)`.
- Tailwind classes do nothing: `p-4`, `hover:bg-white`, `md:flex` are `p=16`, `:hover/bg=white`, `@md@d=flex`.
- A class named exactly like a value shorthand (`row`, `wrap`, `fixed`, ...) is styled even when meant as a name.
- `;` followed by a property shorthand and `=` starts a declaration: write `content='a;b\=c'`.
- One element with many selector tokens: one token per line in the class attribute, plain declarations first.
- Repeated child styling goes on the parent (`>li/padding=8px`), not on every child.
