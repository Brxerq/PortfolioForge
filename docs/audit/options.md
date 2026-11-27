# Audit 1.4: every option works

Auditor area: 1.4. Worktree `fa-w1` (branch `run/final-audit-w1`, at 94ba49c). All test output is in SCRATCH, nothing committed.

How it was checked (scripts in `SCRATCH/audit/opt/`):

- `zz-audit-options.test.ts`: a vitest run through the repo's own render code (`Page`, `layoutsFor`, `parseConfig`, `renderIssues`, the builder's `switchTheme`). Every section kind x every layout the theme offers x 5 themes x 4 contents (demo, empty lists, top-level lists at their schema max, every list at its max): 540 renders. It also writes one config per option for the browser pass. Results: `ssr.json`.
- `options.mjs` + `pairdiff.mjs` + `probe.mjs` + `pointer.mjs`: the built builder (`next start`, port 5302) `/preview` route, which draws the real engine for any config posted to it. For each theme: every `look.style` option, every `decor` choice, every `chrome` choice and every `look.themeOptions` choice. Each one: full-page screenshot compared with the same key's first option, overflow at 1280 and 390 px, console errors. Hover parts by hovering a button or icon, `modeSwitch` by clicking the switch and reading `html[data-lens]`, pointer effects by moving the mouse. Results: `options-results-*.json`, `pairdiff-*.txt`, `pointer-results.json`. Shots: `SCRATCH/audit/shots/options/`.
- `maxpage.mjs`: per theme, all 22 section kinds on one page at their max items, and with empty lists; every "Show more" opened; items counted; overflow at 1440, 390 and 320 px. Results: `maxpage-results*.json`.
- `games.mjs`: each of the 9 games on Classic and on its own theme. Desktop keyboard, Pixel 7 touch (hasTouch), reduced motion. Results: `games-results.json`, shots in `shots/options/games/`.
- `full.mjs`, `sp.mjs`, `blog50.mjs`, `printall.mjs`: the built `full` site (served on 5310) and the `classic`..`studio` sites (5311-5315), plus one extra build `blog50` (full config + 50 posts, one a draft, a post with a long word and a 300-character code line, and `page: true` on experience, showcase, open source and testimonials with 12-30 items), built with `PAGES_BASE_PATH=portfolio` in fa-w1 and served on 5316.

## Findings

### Printing the page gives mostly blank pages, in every theme

- Severity: high
- Where: `packages/engine/src/print.css:65` (`main * { opacity: 1; transform: none; }`) loses to `packages/themes/src/classic/classic.css:212` (`[data-classic] [data-wait] { opacity: 0; }`, the scroll reveal that marks everything below the fold)
- Proof: `node SCRATCH/audit/opt/printall.mjs` prints each built theme site to A4 right after load (what a visitor gets with Ctrl+P before scrolling). Pages with no text: classic 9 of 10, terminal 6 of 8, forge 10 of 12, paper 9 of 13, studio 9 of 14 (`pypdf` text length per page, e.g. classic `[332, 0, 0, 0, 0, 0, 0, 0, 0, 14]`). PDFs: `SCRATCH/audit/shots/options/full/print-<theme>.pdf`, page render `print-pdf-p2.png` (blank). With print media on, the Experience header has computed `opacity: 0` (`printprobe.mjs`). After scrolling the whole page first, the same print has text on all 8 pages (`print-scrolled.pdf`). The e2e test `tests/e2e/site.spec.ts:93` only checks the h1 and the hidden parts, so it passes.
  Every theme uses the same hook: with print media on, `printprobe2.mjs` finds 34 (Terminal), 37 (Forge), 48 (Paper) and 62 (Studio) elements with text at `opacity: 0`, all carrying `data-wait` (for example `H2.term-head [data-wait]`, `H2.forge-heading`, `ARTICLE.pp-lead`, `DIV.st-bio st-rise`). Control: the same sites scrolled to the bottom and back first print with no empty page (terminal 6/6, forge 9/9, paper 11/11, studio 10/10 pages with text; `print-<theme>-scrolled.pdf`).
- Who it hurts: visitor (a recruiter printing or saving the CV page as PDF gets one page and blank sheets)
- Suggested fix: in `print.css`, override the reveal for every theme, for example `[data-wait] { opacity: 1 !important; transform: none !important; }`, and extend the print e2e test to check that the last section's heading is visible in each theme.

### A long word in a blog post widens the whole post on a phone, so text, cover and code are cut off

- Severity: medium
- Where: `packages/sections/src/blog/post-page.tsx:40` (`<PanelContent className="grid gap-4">`: the implicit grid column takes the min-content width of the longest word)
- Proof: `blog50` build, `/portfolio/blog/post-49/` at 320 px: the `pre` and the column are 929-931 px wide inside a 304 px frame; `main` clips (`overflow-x: clip`), so the page shows no scroll bar but the right two thirds of the cover, the code block and the heading "Heading long long long ..." (normal words) are cut off. Screenshot `SCRATCH/audit/shots/options/full/blog50-post49-320.png`. Ancestor chain from `wprobe.mjs`: `PRE w=931` > `DIV.p-4 grid gap-4 w=302 disp=grid` > `SECTION w=304`. The demo post with only a long code line is fine (its `pre` scrolls inside: `sw=327 cw=268`, `post-code-320.png`), so the trigger is the 120-letter word in a paragraph. That a bare URL pasted as text does the same is inferred (one unbroken run of letters), not tested.
- Who it hurts: visitor on a phone; person writing posts with a pasted link
- Suggested fix: give the grid one shrinkable column (`grid-cols-[minmax(0,1fr)]`) and let paragraph text break long words (`overflow-wrap: anywhere` on the post's text blocks).

### A section's own page does not show every item: some stay behind "Show more", and are missing without JavaScript

- Severity: medium
- Where: `packages/sections/src/projects/view.tsx:104` (`main.slice(0, MAX)` also on the `/<id>/` page), same pattern in `experience/view.tsx` and `showcase/view.tsx`; the own page is drawn by `Page` with `only`
- Proof: `full` site, `projects` with `page: true` and 10 items: `/portfolio/projects/` has 7 items in its HTML; "Show more" brings it to 10 (`sp.mjs`: `before: 7, after: 10`; with JavaScript off: `noJS page items 7`). `blog50` site: `/portfolio/experience/` shows 9 of 30 jobs until "Show more" (with JavaScript off it stays 9); `/portfolio/ai-demos/` (showcase) shows 3 of 30 until "Show more" (`sc.mjs`: `3 -> 30`, no JavaScript `3`). AGENTS.md says the own page has "every item". The home page also shows both "Show more" (opens 1 more item) and "View all" for the same list (`sp.mjs`: `btns: [ 'All', 'Show more' ], links: [ 'View all' ]`, 5 items, then 6). Open source and testimonials own pages are fine (20/20 and 12/12).
- Who it hurts: visitor (and search engines: the hidden items are not in the page's HTML); person building a site who turned on "Own page" to show everything
- Suggested fix: on an own page (`only` set) draw the whole list without the Show more cut; on the home page with `page: true`, drop Show more and keep View all.

### Studio's footer "none" still draws the whole footer

- Severity: low
- Where: `packages/themes/src/studio/shell.tsx:185-211` (`chrome.footer` `none` and `line` both draw `.st-foot`; only the year line differs)
- Proof: `probe.mjs` at 1440 px: `footer: line` gives `st-foot h=182 "Hassaan / (c) 2026 Hassaan / GitHub / LinkedIn / X / Website / Email"`, `footer: none` gives `st-foot h=182 "Hassaan / Hassaan / GitHub / ..."`. Full-page diff none vs line: 0.0001. In Classic, Terminal, Forge and Paper, `none` removes the footer (page size changes). `none` is not in Studio's `hide` (`packages/themes/src/studio/theme.ts:76`).
- Who it hurts: person building a site (picks "No footer" and the footer stays)
- Suggested fix: either draw no `.st-foot` for `none`, or add `footer: ['none']` to Studio's `hide` so the builder does not offer it.

### Paper's avatar ring "dashed" draws nothing

- Severity: low
- Where: Paper's portrait `.pf-avatar` (`overflow: hidden`) clips the ring, which is drawn as `::after` at `inset: -4px`
- Proof: `avshot.mjs`, Paper default page at 1440 px: `.pf-avatar::after` is a 2 px dashed border at `inset: -4px`, its parent has `overflow: hidden`; a clip screenshot of the portrait differs from `avatarRing: none` in 2 pixels only (bbox `(341, 12, 342, 14)`), while `solid` differs over the whole portrait. Shots `SCRATCH/audit/shots/options/paper-avatarRing-{solid,dashed,none}-clip.png`. `dashed` is not in Paper's `hide`.
- Who it hurts: person building a site (picks a ring that never shows)
- Suggested fix: draw Paper's dashed ring inside the portrait (or as an outline), or add `avatarRing: ['dashed']` to Paper's `hide`.

### Paper's drop cap switch shows no change on the demo page

- Severity: low
- Where: `packages/sections/src/themed/paper/kit.tsx:13` (`dropCap` only for a first About paragraph of 120 visible characters or more)
- Proof: `probe.mjs` on the Paper page: no `.pp-drop` element with `dropCap` `true` or `false` (only `data-opt-drop-cap` flips); full-page diff 0.0000. The demo's About paragraphs are shorter than 120 characters.
- Who it hurts: person building a site (flips "Drop cap" in Design and sees nothing, may think it is broken)
- Suggested fix: no code change needed; a hint under the switch ("shows on a first paragraph of three lines or more") would explain it.

### The 404 page's tab title does not say the page was not found, and its content sits flush on the column edge

- Severity: low
- Where: `apps/site/app/global-not-found.tsx:12` (uses the site title), `apps/site/lib/not-found-body.tsx`
- Proof: `/portfolio/nope/` returns 404 with `<title>Hassaan - Full-stack developer</title>` (and `noindex`, which is right). Screenshot `SCRATCH/audit/shots/options/full/404.png`: the h1 and the Home button touch the column's left rail, with no gap between them. The Home link keeps the base path (`/portfolio/`, `/portfolio/ar/` for `/ar/nope/`, lang `ar` set). No overflow at 390 px, no console errors other than the 404 itself.
- Who it hurts: visitor (a screen reader and the tab list say the site name, not that the page is missing)
- Suggested fix: title `Page not found · <site title>` from the same string; a little padding on `.pf-not-found`.

### Terminal's own dock needs a 1620 px screen, not the 80rem AGENTS.md states

- Severity: low
- Where: `packages/themes/src/terminal/terminal.css:449` (`@media (min-width: 101.25rem)`), AGENTS.md "Rail, floating and the docks show only on wide screens (80rem and up)"
- Proof: `probe.mjs` in the builder preview: `chrome.dock: themed` in Terminal draws no dock at 1280 px (`dock: 0`), one at 1700 px (`dock: 1`). Screenshot diff themed vs none at 1280 px: 0.0000.
- Who it hurts: person building a site (picks a dock and sees nothing on a laptop)
- Suggested fix: say in AGENTS.md (and the builder hint if there is one) that Terminal's own dock needs a wider screen; no code change.

## Checked and fine

- Section kinds x layouts x themes (vitest, 540 renders): no render throws, every config passes `parseConfig` and `renderIssues`, every render has the section heading `id="x-title"`, no `undefined`, `NaN` or `[object Object]` in the text. Empty lists and max lists (top level and every level) included. Slowest render 1017 ms (Terminal experience, every list at max).
- All kinds on one page per theme in the builder preview, max items and empty lists: no console errors, no overflow at 1440, 390 or 320 px, no text running out of its box at 320 px; after "Show more" every item shows (experience 30/30, projects 40/40, showcase 30/30 in Terminal, likewise the others). Socials draws only a hidden heading in Terminal and Forge when a hero is on the page; that is by design (the hero draws the links). Blog shows the newest 3 on the home page by design.
- `look.style`, all 5 themes (`options.mjs` full-page diff per option against the key's first option, then `verify.mjs` computed-style signatures of the part itself, or a hover or clip probe where the page-level diff was small): every option of avatar, avatarRing, button, card, title, nodes, background, canvas, entrance (5/5 distinct reveal animations in every theme), buttonHover, iconHover (5/5 distinct hovered icon styles in every theme) and modeSwitch (each runs its own `html[data-lens]` shape and flips the mode) changes the part. No console errors and no overflow at 1280 or 390 px for any option in any theme. Expected exceptions: options in a theme's `hide` draw like another (Terminal avatar hexagon/blob; Forge avatar rounded/blob fall back to square; frame rails in Forge, Paper and Studio); Studio leaves `tag` out of its `parts`, and every tag option is byte-identical there; Classic `background: wash` equals `flat` on the demo because the hero scene covers the wash (computed `background-image` differs). Paper's `buttonHover: sheen` is an underline on hover, which the hover probe did not read; the rule is in `paper.css:930`. Studio `nodes: plus` and `square` give the same computed background prefix but different pixels, so not counted as a no-op.
- `decor`, all 5 themes: every frame, grid, rulers (and `cm`), texture, nodes and background choice changes the page (signatures 4/4 distinct for nodes and rulers in every theme). `pointer` spotlight, crosshair and trail draw when the mouse moves (`pointer.mjs`: spotlight 0.06-0.09 of the view in every theme); `magnetic` shows no pixel change in Forge and Paper with no button under the pointer (not a bug proven). Terminal's `texture: scanlines` is off with `look.motion: none` by design (`terminal.css:605`) and shows with motion on (`tube: 1`).
- `chrome`, all 5 themes: every nav, footer, dock and separator choice changes the page, except Studio footer `none` (finding above) and `dock: themed`, which is each theme's own (Classic, Paper and Studio: none; Terminal: see the dock finding).
- `look.themeOptions`: Terminal prompt text and cursor (`bar` 4 x 27 px, `underline` 15 x 4 px); Forge spotlight, sparks (3/3 distinct with motion on) and nameplate (4/4); Paper columns (3/3 distinct column counts at 1440 px) and rule; Studio tiles (three and five differ from four; six is the default) and marquee (2/2 with motion on). Paper drop cap: see the finding above.
- Section layouts beyond the first: hero (centered, split, editorial, classic) and video (classic, split, cinema) are the only kinds with more than one layout in any theme; `maxpage.mjs` with each of them, max items and empty lists, in all 5 themes: no console errors, no missing section, no overflow at 1440, 390 or 320 px.
- Hero games, all 9, on Classic and on their own theme (14 runs): nothing loads before Play; Play starts the game; after the keys the frame has changed and focus stays in the play area; Pause shows Resume; on a Pixel 7 the touch pad shows and every pad button is at least 44 px tall and works (pairs tiles 87 x 44 px); no overflow on the phone; with reduced motion the 8 moving games show "Motion is off" and no Play, and Pixel pairs still offers Play. No console errors in any run.
- Translations (`full`: `ar` right to left, `es`): `/`, `/ar/`, `/es/` give 200 with the right `lang` and `dir`, canonical and `hreflang` links for all three plus `x-default`; the language menu lists all three with the current one marked, and going from `/ar/` to `es` through the menu lands on `/portfolio/es/`. `/ar/blog/`, `/ar/blog/before-i-ship/`, `/ar/projects/`, `/es/blog/small-pages/` give 200 with the right language. No overflow at 390 px, no console errors.
- Blog (`full` and `blog50`): the list page `/blog/` lists every post but the draft (49 of 50 in `blog50`); the draft has no page (404) and is not in the sitemap; the home section shows the newest 3; each post has its own title, canonical and `og:title` and a back link to `/portfolio/blog/`. 51 posts are refused by `pnpm validate` ("sections[14].content.items: Keep 50 or fewer"). A code block alone scrolls inside its box at 320 px (keyboard reachable: `tabindex=0`).
- Section pages: View all link `/portfolio/<id>/`, the page gives 200 with its own title and canonical, the back link `/portfolio/#<id>` ("Home") lands back on the section. (See the finding about items behind Show more.)
- Contact form with `form.action` (fake endpoint by `page.route`, no real service): 200 shows "Sent. Thank you." and clears the form; 500 shows "Could not send the message. Write by email instead" with a `mailto:` link and keeps the text; the honeypot `pf_hp_field` is present, inside an `aria-hidden` box measured at 1 x 1 px, `position: absolute`, `overflow: hidden`, `clip: rect(0,0,0,0)` (`hp.mjs`), `tabindex=-1`, `autocomplete=off`, and Tab from the message field goes straight to Send; filled by a bot, nothing is posted and the page says sent. The POST is one multipart FormData with name, email and message, no honeypot.
- Contact form without `form.action` (`classic` site): no honeypot; Send navigates to `mailto:hassaan@example.com?subject=...` and shows the "Your mail app opens" note with a fallback link.
- CV: two "Download CV" links (hero and contact), both `/portfolio/uploads/cv.pdf` with the base path; the file gives 200, `application/pdf`, starts with `%PDF-`.
- 404: missing pages under `/portfolio/`, `/portfolio/blog/`, `/portfolio/ar/` give status 404 and the site's 404 page in the right language with a Home link that keeps the base path.
- Print style (apart from the blank pages above): nav, canvas and the hero scene are hidden, body is black on white, nothing fixed, no overflow.

## Not checked

- Per-key effect in the games: for the moving games the frame changes on its own, so "frame changed" does not prove each key acts. The repo's e2e test "hero game" also only presses keys and checks focus, so per-key effect is unproven anywhere.
- Blog post page and 404 page checked in the Classic build only (both are shared code for every theme); the blank print pages were checked on all 5 theme builds.
- The preview pass waits a fixed 900 ms per option. Every row that looked like a no-op was re-checked with an element probe, so a slow render could hide a change but not invent one.
