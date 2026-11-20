# Backlog

One line per item: what is wrong or missing, where, how we know it is fixed. Grouped by phase, most visible first.
`[x]` done, `[ ]` open, `[!]` blocked.

## Real-data test 2

Two tests with the author's real data, kept outside git (`PF_SITE_DIR`). Part 1: a look-alike of the author's live
site, made by hand in the builder (no AI). Part 2: "Fill from my CV" with the author's PDF CV and Codex, then Accept.
Fixed on branch `real-data-test-2`, not merged. Size: S small, M medium, L large. The look-alike gaps already in "Morning test gaps" (no video
or games-grid section, seed-only activity, "GMT+5" time zone, no build from `PF_SITE_DIR`, one dev server per
checkout) were seen again and are not repeated here.

### Part 1: look-alike by hand

- [x] "Get logo" gave no logo for 4 of the author's sites. Now: an SVG icon file is offered and drawn to pixels
      before upload (`lib/svg-size.ts`, `reencode`); a PNG icon with camera data is offered (drawn again, which drops
      it); an address that does not connect is tried last for the next file, so a dead IPv6 address costs its 3 s
      once, not per file. 3 of the 4 sites give a logo now; the fourth sends an outage page for every file. The
      no-logo message now says to upload a picture of it. `logo.test.ts`.
- [x] Two "Get logo" results at once: the later upload wrote back the list as it was when it started, so the first
      logo was lost (stale `onChange`). The field now calls the newest `onChange` (`picture-field.tsx`). Not run
      again by hand with two at once.
- [x] Text typed in one item's domain field ended in another: not reproduced. Likely cause fixed: a found logo moved
      the focus to its alt text field even when the person was typing elsewhere; now only when the focus is still
      in that picture field.
- [x] A box no longer cuts text at its limit (schema fields, `limit` in `TextField`): the text stays, a count shows
      from 80% of the limit, and past it the field says "Use N characters or fewer". Checked in the builder.

### Part 2: "Fill from my CV"

- [x] Accept with no sign: not a bug. "Applied. Undo (Ctrl+Z) takes it back." shows under the CV box after Accept
      (`cv-import.tsx`); the author did not see it. No change.
- [x] The own website in the CV header is now taken: an address alone between separators on a top line with the
      email or phone (`cvLinks`). "Node.js Developer" or `index.js` there is not. `links.test.ts`; the author's CV
      gives it now.
- [x] The LinkedIn link was lost. The PDF shows "linkedin.com/in/<name>" and links it to another address; both
      counted as two LinkedIn links, so the demo's link stayed and "Remove the sample content" then took it away.
      Now the words followed by the address they link to are one link, the address (`cvLinks`), and a demo link
      never stays over the CV's own when the sample content goes (`applyCv`). `links.test.ts`, `cv.test.ts`. A
      run with the author's CV and Codex just before this fix gave every job, project, school and skill with its
      link; only LinkedIn was missing. Not run again with the AI after the fix.
- [x] Links behind PDF words: each linked word is followed by its https address in the CV text (`withLinks` in
      `lib/cv/read.ts`), unless the words already show it. The author's CV now gives the project's link, and the
      company sites. `read.test.ts`.
- [x] Prompt (`lib/ai/cv.ts`): work under a job stays in the job's highlights; a product is a project only with its
      own CV lines; keep the CV's verbs; no dates in descriptions; a job's and project's `skills` from its own lines;
      the bio is the CV's own summary, or empty when there is none (then the demo bio goes and the missing list names
      it). Code guards where cheap (`tidyProjects`): a date at the start of a project description goes, and a
      description two projects share goes. The prompt part needs a new "Read my CV" run to see.
- [x] A section the fill changes loses the demo's own title ("Live sites", "Stack"); a title the person typed stays.
      `cv.test.ts`.
- [x] Hidden Activity not in the missing list: no change, on purpose. The graph was always drawn from a seed (no real
      data, "Morning test gaps" 4), so "add your own" would ask for something the builder could not take.
- [x] The author's real GitHub graph could not be shown. Now "Get from GitHub" in the Activity form reads the user's
      public graph page on github.com (the user name only, one fixed address, no redirects, 2 MB, 10 s), and keeps the
      days in the config (`github`: user, counts, GitHub's own shades), so the site fetches nothing. A page it cannot
      read fully changes nothing. Edit with AI never sends or changes it. It is a snapshot: press the button again to
      bring it up to date. `github.test.ts`, `data.test.ts`, `scopes.test.ts`. Not yet in the missing list.

## Launch run

Goal: green CI, a light site, every config choice drawing, new features (crop, 404, CV download and print, chrome
variants with a nav section picker, contact form), polish, and a double-click start for non-coders.

Integration branch `run/launch` (worktree `.claude/worktrees/launch`, from `main` at `3bdcef3`). Worker branches
`run/launch-<name>` start from `run/launch`. Not merged into `main`, not pushed. Started 2026-11-16 06:26 (+05:00).
Notes and the report: `.claude/worktrees/launch-notes/` (outside git).

### Workstreams

| Id   | Work                                                                                 | Branch                                    | State                   | Next step                                     |
| ---- | ------------------------------------------------------------------------------------ | ----------------------------------------- | ----------------------- | --------------------------------------------- |
| W0   | Baseline: gates, weight trace, choice table, pictures                                | (read-only)                               | done                    | -                                             |
| W1   | CI green, gate list, pages.yml, launch.json, `builder.tsx`, schema v19, preview test | `run/launch-ci`                           | merged                  | check CI on GitHub                            |
| A    | Site weight (games on first Play, unused theme CSS dropped)                          | `run/launch-weight`                       | merged 437ea56          | -                                             |
| A2   | Site weight 2 (framer-motion, command menu off the first load)                       | `run/launch-weight2`                      | merged                  | visitor-theme shells still in the first chunk |
| B    | Builder polish                                                                       | `run/launch-builder`                      | merged 437ea56          | -                                             |
| C    | Crop and resize                                                                      | `run/launch-crop`                         | merged 3fc514c          | -                                             |
| D    | 404, CV download, print                                                              | `run/launch-cv`                           | merged 437ea56          | -                                             |
| E    | Contact form                                                                         | `run/launch-contact`                      | merged 2374af7          | test with real form services                  |
| F    | Starter scripts                                                                      | `run/launch-starter`                      | merged 2ca8db6          | run on macOS and Linux                        |
| G    | Every choice draws                                                                   | `run/launch-decor`                        | merged 8f7d2d3          | -                                             |
| H    | `chrome.nav`, `footer`, `dock` in every theme, nav section picker                    | `run/launch-chrome`                       | merged                  | -                                             |
| I    | Themes look                                                                          | `run/launch-themes`, `run/launch-themes2` | merged 0f7436e, 21f6dc0 | RTL in shared cards                           |
| J    | Hero games                                                                           | `run/launch-games`                        | merged 5051ae6          | -                                             |
| K    | Built site quality (JSON-LD, head tags)                                              | `run/launch-seo`                          | merged 22ebbe1          | Lighthouse on a quiet machine                 |
| fix  | Wave 2 review fixes                                                                  | `run/launch-fix`                          | merged                  | -                                             |
| fix2 | Wave 3 review fixes                                                                  | `run/launch-fix2`                         | merged                  | -                                             |
| fix3 | Wave 4 walk fixes (rails, theme switch carry-over)                                   | `run/launch-fix3`                         | merged                  | -                                             |

### Wave 0 results

- [x] Gates at `3bdcef3`: all pass but `format:check` (`docs/assets.md`). e2e 404 passed, 23 skipped; racy:
      `builder.spec.ts:196` (visitor theme switch by keyboard) and `translate.spec.ts:60`; near the 30 s limit:
      `mode-switch.spec.ts:75`, `:84`, `:94`, `builder.spec.ts:1058`, `style-parts.spec.ts:151`.
- [x] Site weight cause: `hero/parts.tsx` (server) imports `games/registry.ts`, whose `load: () => import(...)` lines
      point at `'use client'` files, so Next ships all nine games with every page. A prototype (loaders only in
      `frame.tsx`, unused theme CSS aliased away) cut first-load JS from 1074 to 328 KB gzipped and CSS from 53 to 21 KB.
- [x] Choices with no reader: `decor.frame` outline and brackets (and color, intensity), `decor.grid` blueprint and
      crosshair, all of `decor.background`, all of `decor.nodes`, `decor.pointer.intensity`, `decor.rulers` unit,
      intensity and color, `SectionStyle.frame`. Some themes only: `decor.rulers` (Terminal), `decor.texture` (Terminal
      scanlines, Paper one grain for all), `chrome.nav` (Forge; pill is top), `chrome.footer` and `chrome.dock` (drawn
      as on or off only). `SectionStyle` has no builder control.
- [x] Baseline pictures: 280, in `.claude/worktrees/launch-notes/baseline/` (every theme, light and dark, desktop and
      phone, each game's preview before Play, experience, projects, skills, contact).

### Field names (schema v19)

- `contact.content.form`: `{ "action": "https://..." }`.
- `site.cv`: `{ "path": "uploads/<name>.pdf" }`.
- `chrome.navSections`: up to 8 unique section ids; unset is today's four kinds.

### Decisions taken on the author's behalf

- [x] No `look.style.nav`, `look.style.footer`, `look.style.dock`. `chrome.nav` (top, pill, rail, floating),
      `chrome.footer` (line, columns, signature, none) and `chrome.dock` (none, pill, command, themed) already exist;
      two fields for one thing would confuse people. H makes the `chrome` choices draw in every theme, and the values
      already saved keep today's look. Backup: `backup/launch-chrome-fields-0632`.
- [x] `chrome.nav.sections` cannot exist (`chrome.nav` is an enum), so the picker field is `chrome.navSections`. Ids
      are not checked against the sections: a shell skips an unknown or hidden id, so deleting a section never breaks
      Save. Backup: `backup/launch-chrome-fields-0632`.

- [x] A theme switch in the builder keeps what the person picked by hand. `decor.texture`, `decor.frame`,
      `decor.rulers` and `chrome.nav` go back to none (the default nav) only when they are still the old theme's own
      value; the new theme's own value wins over both. A visitor's theme switch always shows the theme's own. Why:
      losing a person's own edit is worse than carrying one value over. Backup:
      `backup/launch-theme-switch-reset-0012`.
- [x] Paper and Studio `chrome.dock: themed` draws no dock, as before this run (it drew a numbered dock). The numbered
      dock code stays, unused: `packages/themes/src/chrome.tsx`, `classic.css` (about line 1173), `paper.css` (358 to
      370), `studio.css` (433 to 456). Backup: `backup/launch-paper-dock-0051`.

### Decisions taken by the lead

- [x] `site.cv` is `{ path }`, not an asset entry: an asset needs a width and a height and an image type.
- [x] Wave 1 ran beside Wave 0: they touch different things, and it saves about an hour.
- [x] Wave 2 merges in the order F, A, B, E, D, C, each when ready. When two branches are ready together, both merge
      and the full e2e runs once (it takes about 20 minutes).
- [x] CI e2e fix: 2 workers under CI and longer waits on two focus and proposal checks. The cause was CPU load, not
      racy code (each test passes alone in 5 to 9 s). Not checked on GitHub.
- [x] The game preview test stores Windows images only; it skips on the Linux CI runner with a reason.
- [x] Wave 3 started at 09:13 from `437ea56` once both builds passed, before the full e2e: it saves about 40 minutes.
      The e2e at `3fc514c` found the contact form spec failing on the phone project; `run/launch-fix` fixes it.
- [x] Flakes under load, written down: `cli.test.ts` "time limit kills it", `builder.spec.ts:76` (wizard within 5 s).
- [x] H moves up beside G ("should finish"): drawing the `chrome` choices is goal 3 work.
- [x] Blocks game keeps its best score under a new key (`pf-game-best-blocks-loop`): a round is now 5 to 7 swaps, so
      an old stored best of 3 would block every new best.
- [x] A press inside the contact form no longer picks the contact section in the builder preview. On a phone the pick
      switched to the Edit pane and broke the form.
- [x] `chrome.navSections: []` shows no nav links. Unset shows the theme's own links.
- [x] Studio's default `decor.frame` is `none` (was `{}`, which took the page's rails).
- [x] Rail and floating nav and the shared docks show only at 80rem and wider.
- [x] Size budgets in `tests/e2e/site-weight.spec.ts` lowered to about 10% above the new sizes (JS 300, CSS 24,
      index.html 73 KB gzipped).
- [x] Paper footer `line` keeps the colophon (the old footer checkbox wrote `line` in every theme), and a theme switch
      resets `decor.texture` to the new theme's own, so a page does not carry Terminal scanlines or Paper grain into
      another theme. Old files keep their old texture (round 4 `migrate` step, below). Backup:
      `backup/launch-saved-look-1107`.
- [x] `decor.frame` `rails` draws nothing in Forge, Paper and Studio, as before this run (it cut through Paper's
      name); `outline` and `brackets` draw there. Backup: `backup/launch-rails-1159`.
- [x] A visitor theme resets `decor.frame`, `decor.texture`, `decor.rulers` and `chrome.nav` to that theme's own. In
      the builder, a `look.mode` still at the old theme's own default becomes `system` when the new theme sets none
      (round 4 keeps a mode picked by hand: see below).
- [x] The Design group "Frame lines" is now "Page border" in all 8 languages: it clashed with the group "Frame".
- [x] The site build ships only `look.theme` and the `look.visitorThemes` themes; JS budget lowered to 277 KB.
- [x] Backup of `run/launch` before the Wave 3 merges: `backup/launch-pre-wave3-1050` (`0f7436e`).
- [x] The new translations (96 entries in 7 languages) had a model review, not a review by a speaker.
- [x] The game bar wraps at 360 px (German "Ton" ran past the field edge), and the 404 page offers the visitor themes.
- [x] Edit with AI: an expired `claude` sign-in comes on stdout as `terminal_reason: "api_error"`; the builder now says
      "not signed in" in place of "exit 1".
- [x] Builder: `.pf-pane` is `position: relative`, so the hidden live text in the Site step no longer makes the page
      scroll past the app. A picture field whose upload file is gone says so in place of a broken image.

### Round 4 decisions taken on the author's behalf

- [x] Keep `chrome.navSections` (additive, useful). When every picked section is gone or hidden, the nav shows the
      theme's own links (it showed none); a hand-written `[]` still shows none. Backup:
      `backup/launch-navsections-0548`.
- [x] A `look.mode` the person picked in the builder survives a theme switch. The builder keeps the pick next to the
      draft (`pf-builder-picked-mode`), not in the schema; Undo away from it or Load from site ends it. Texture, frame,
      rulers and nav still reset only when they are the old theme's own value. Backup: `backup/launch-mode-pick-0548`.
- [x] A file older than v19 keeps the texture it drew: in the 18 to 19 `migrate` step (no new version) a texture
      that did not draw (scan lines on Classic, for example) becomes none, and Paper's other textures become its
      grain. Paper and Studio `dock: themed` stay held in the drawing code. Backup:
      `backup/launch-texture-migrate-0548`.

- [x] Edit with AI on a whole section, Profile or Site hands a colour, font or theme wish to the Design scope in
      the same flow: the reply sets `design: true`, a second request on look, decor and chrome follows, and one Design
      proposal shows before Accept (one Undo step). A colour becomes own colours (`kind: custom`), which all five
      themes draw; a dark background also sets dark mode with a bright base. "Header" means the hero unless the person
      says nav, menu or top bar. The consent line names the design settings. Confirmed once with the real `codex`
      ("make header red" gave `#dc2626`). Backup: `backup/launch-ai-colour-0548`.
- [x] The provider choices (Claude, Codex, API key) stay in view while one is connected; "Change provider" is now
      "Connection settings" (it opens the program note, the key field and Disconnect). Backup:
      `backup/launch-provider-picker-0548`.

- [x] A new-user walk of the builder (all themes, light and dark, 1440 and 375) found 16 problems; 12 are fixed
      (`launch-notes/r4-walk-fix.md`). Left for later: theme cards draw late or cropped for the first seconds, picture
      pickers list names with no thumbnails, Skip on wizard step 1 goes to step 2, Midnight covers are cropped to 16:10.

### Round 6 decisions taken on the author's behalf

- [x] A colour wish on a section changes only that section: the reply sets `sectionAccent`, written to that section's
      `style.accent` (no schema change). The round 4 hand-off stays for fonts, the theme and a page background only.
      On Profile and Site a colour wish is not handed on any more: the reply's note points to the section's own Edit
      with AI or to Design. "Header" on the Hero is the Hero. Backup: `backup/launch-style-marks-1106`.
- [x] Every theme shows a section's colour on its name: the hero's name and a section's title wear the accent ink
      (they stayed the page ink, so "make the hero red" hardly showed in Classic, Midnight and Paper). Studio fills
      the section's field as before. Paper's large masthead name is the shell's, not the hero's, and stays ink.
      Backup: `backup/launch-style-accent-1144`.
- [x] A section's colour keeps its hue on names and `==words==`: they wear `--section-ink`, the pick made readable
      (AA) on the page and card colours of the palette in use, one value per palette. The link ink (`--link-color`)
      must also pass on fills mixed from the pick and on every palette at once, which turned red near white in
      Classic's dark mode. A highlight title sits on such a fill and keeps the link ink. Inside a section with its
      own colour, that colour wins over `look.colors.title` for the title. Backup: `backup/launch-style-ink-1211`.
- [x] Text styling: the bio grammar grew `==accent colour==`, marks nest, and a mark takes no space just inside it
      (so `2 * 3 * 4` and `a == b` stay text; a bio that had `* x *` no longer draws italic). Section text takes
      `**bold**`, `*italic*` and `==accent colour==`, no link (the text often sits inside a link): the fields are the
      ones described with `MARKS` in each kind's schema, which the JSON Schema, the form hint, the AI's field list and
      the test `marks.test.ts` (every layout of every theme) all read. Names (company, titles) take marks too, since
      "make Acme Labs bold" names a company. Left plain: the profile name and headline, section titles, skills, tags,
      roles, prices, people's names. Schema version 20 with no data step: an older text draws as before unless it
      already held such a mark. A word's colour is the accent, so "make fast red" marks the word and gives the
      section that red, with a note that the section's other accent parts take it too. In Studio a field has one ink,
      so `==words==` is a marker stroke. Studio's showcase name stays plain (it is split into words). Backup:
      `backup/launch-style-marks-1106`.
- [x] A reply may carry a `note` (200 characters, never written to the site file): what it cannot do and what it
      offers. It shows above the changes, with "Do that instead" (a follow-up that quotes the note). "The AI changed
      nothing" is never alone: without a note it says what the part can change.

- [x] Round 5: Scene is the first Hero field, with thumbnails of the 4 pixel scenes (they were 1500 px down the
      form, in a list of 46 names). Backup: `backup/launch-scenes-0829`.
- [x] Round 5: every nav option sits cleanly with Classic's frame rails. The rails beside the top bar are plain (they
      cut through it before, on the default page too); the pill's rails start under the capsule; in rail mode the
      bar, column, rails and bands line up edge to edge. Left: in Paper and Studio rail mode the section blocks start
      12rem in from the start edge. Backup: `backup/launch-nav-rails-0829`.
- [x] Scenes from the author (2026-11-17): 20 panoramas (`packages/engine/src/landscapes.ts`, 12 scenic, 4 anime black and red, 4 anime black and white) with weather and a Pause button, merged at `755a236`. Decisions taken on the author's behalf: (1) the pickers offer scenes only, as the author's change does; old picture ids still load. (2) The Hero form shows one group of thumbnails per scene group; the `pixelScenes` builder word is gone. (3) A scene is now its own file: the site writes `scenes/<id>.webp` for each scene the config uses (`apps/site/app/scenes/[file]/route.ts`), the page links it, and the builder serves the same path. Before this, every use copied the picture into the page twice: `index.html` was 2498 KB gzip against a 73 KB budget, now 62 KB. Download SVG still embeds the picture. (4) The author's own commit `027ed84` (same scenes on `a960b2e`) was merged with `-s ours` after a diff showed it had nothing `run/launch` lacked.

### Round 7 decisions

Two section kinds, `highlights` and `blog`, in one schema step (version 21). Backup of the branch before the design
choices below: `backup/launch-sections-design-1332`.

- [x] Limits. Highlights: 24 pictures, a caption of 200 characters, a link that starts with `https://`. Blog: 50
      posts in a section, a title of 160 characters, a slug of 64 (a lowercase letter first, then lowercase letters,
      numbers and dashes, like a section id), a summary of 400, 12 tags of 40, a body of 200 blocks, 2000 characters
      a block and 40 000 a post (`BLOG_LIMITS` in `packages/sections/src/blog/schema.ts`).
- [x] A post's body is a list of blocks, each a string in a small Markdown: a paragraph, `## ` and `### ` headings,
      `- ` and `1. ` lists, `> ` quotes, and code between two fence lines. Text takes `**bold**`, `*italic*`,
      `==accent colour==` and `[link](https://...)`; code takes none. A block is one translated text, so it has that
      text's limit, and a code block is never translated. Nothing is ever read as HTML: a tag is drawn as the text it
      is. The builder shows the body as one box (an empty line ends a block; code keeps its empty lines) with the post
      drawn under it.
- [x] A post's page lives inside the one `[[...lang]]` segment: `/blog/<slug>/` and `/<language>/blog/<slug>/`. The
      engine's `Page` takes the post as its children and draws it in the theme's shell, with no sections: the menus
      list none, so nothing links to a part that is not on that page, and the language menu goes to the same post.
      The post has the page's one `h1` (Paper's masthead name is a paragraph there). The top link goes back to the
      blog section. A language tag is never `blog`, so the two address forms cannot clash.
- [x] A slug is unique in its section (the kind's schema) and across the page's blog sections (`pnpm validate`).
- [x] A draft is never drawn: no card, no page, no sitemap line, and it is not in the builder's preview either. It
      stays in the form, where its tick is. A post keeps its place in the list, so a click on a card still picks the
      right post with a draft before it.
- [x] The blog's cards are each theme's Writing list (title, date, summary, tags, cover), with links to the site's
      own pages. No new layout and no new CSS: the CSS budget had 157 bytes left. A post's page is one layout for
      every theme, in the theme's tokens, fonts and shell.
- [x] The strip moves with one Web Animations loop, not CSS: no rule ships for a page without the section. The copies
      that close the loop are made in the browser only (`aria-hidden`, `inert`), so the built page holds each picture
      once. A click on a copy opens the picture under the pointer. The loop holds under the pointer, on keyboard
      focus, behind the open picture, in a hidden tab, off screen and on its Pause button; held, it is a row to
      scroll at the place it stopped. Reduced motion and `look.motion` `none` give that row from the start, with no
      button. Speed follows `look.motion` (`subtle` 32, `lively` 64 pixels a second). It flows toward the start of
      the line, so to the right on a right-to-left page.
- [x] No direction option: it was not needed for any theme and would be one more field.
- [x] A picture's link shows on its caption in the open view (the site's host name when there is no caption): the
      picture itself opens the large view, so it cannot also be a link.
- [x] The Pause and Resume names are the hero games' words (`strings.game`), already in every language.
- [x] The demo page has neither section: both would add to the page weight for every clone. The samples show with
      "Add a section". The e2e copy (`tests/e2e/langs-fixture.ts`) has both.
- [ ] Not built: an RSS feed, a page that lists all posts, tag pages, a table of contents, pictures inside a body.

### README decisions

The GitHub README's cards now match the picked theme (`run/launch-readme`). Decisions taken on the author's behalf:

1. Scene picture: each built-in scene is kept a second time as an 840 x 280 JPEG (quality 0.72, 60 to 112 KB as a data URL, 1.7 MB in all) in `packages/export/src/readme/scenes.ts`, written by `pnpm gen:readme-scenes` (a Playwright browser draws the WebP on a canvas, as the builder does for uploads). Why: GitHub is not known to show a WebP inside an SVG, the repo has no image library (`sharp` is only there through Next, not declared), and a dependency for this was not allowed. Cost: 1.7 MB more in the repo, and a new scene needs the command (a test fails without it). Backup: `backup/launch-readme-scene-encoding-1158`.
2. An uploaded hero picture or avatar is not used in the header card: uploads are WebP, and the export has nothing to turn one into a JPEG. Only built-in scenes show.
3. Fixed mode: with `look.mode` `light` or `dark` the light and the dark file are the same picture, in that mode, as the site shows that mode to every visitor. With `system` they differ.
4. Each theme's hand, in system fonts only (Backup: `backup/launch-readme-skins-1210`): Terminal has mono type, a window bar, `<prompt>:~$ whoami` and a still cursor (`themeOptions.terminal`); Midnight has an accent light from the top (`spotlight`: 10% soft, 16% strong), still sparks and the name and card titles in the name plate's pixel capitals, with plain text when `nameplate` is not `pixel`, a letter is not in the plate's set, or the name is too long; Paper has serif type, a double rule over the name and a rule under each title (`rule`); Studio has heavy capitals, the name on an accent tile, numbers on tiles and a thick ink edge. `outline` and `embossed` name plates draw as plain text.
5. `look.colors`: `title` colours the card titles and their mark, `tag` the chips' text and edge, both moved for AA as on the site (`partInk`). `button`, `avatarRing` and `canvas` have no part in a card and are not used. The weather keeps the scene's own ink.
6. `look.radius` now also sets the chips' corners (0, 8, 14, 14); before, chips were always pills.
7. Motion: only the scene's weather moves, slowly (snow 16 s and 26 s for one fall), as two layers that loop without a seam. `look.motion` `none` writes no animation at all. `@media (prefers-reduced-motion: reduce)` stops it.
8. The scene sits on top of the header card at its full 3:1 (840 x 280), the name under it on the page colour, so no text is on the picture and the AA check holds.
9. The README's pictures are now HTML (`<picture>`, and `<a>` for the site link) and each card's file name ends in `-light` or `-dark`. A re-export removes the old `cards/<name>.svg` files it wrote.

Checked here: every card loads inside `<img>` in Chromium, light and dark, and the weather moves. With reduced motion it stands still, inside `<img>` (Chromium started with `--force-prefers-reduced-motion`; Playwright's own emulation does not reach inside an `<img>`) and opened as its own page. Seen by eye: every theme, light and dark, and snow, embers, rain, leaves and mist once each. Not checked: Firefox and Safari. Pictures: `.claude/worktrees/launch-notes/r8-readme/before` and `after`.

### CV fill decisions

"Fill from my CV" now builds the whole page and lists what is missing (`run/launch-cvfill`). No schema change. Decisions taken on the author's behalf (backup: `backup/launch-cvfill-design-1352`):

1. One request, not two. The reply's schema was at the providers' limit (16 optional fields), so the new lists (`testimonials`, `openSource`, `stats`, `services`, `publications`) are required, empty when the CV has nothing, and their items have required fields only: no `suffix` on a number, no `icon`, `price` or `link` on a service, no `page` on open source work. A second request would have cost the person twice the time and tokens.
2. Where each CV fact goes. Summary: bio and site description. Place, email: profile. Phone and links of every kind with a known host: profile links, found in the CV text (`cvLinks`), never by the AI. Volunteer work: an experience item with `side`. Spoken languages: a skill group. Awards: the education section's `certifications`, beside the certificates. Testimonials: only a quote printed in the CV; a reference with no quote is left out. Open source: only with its repository link in the CV, else a project. Numbers: `stats`, up to 4, only ones the CV states. Publications: no kind fits (`writing` needs a link and a month), so they are the text of a `custom` section titled "Publications" (the title is English whatever the CV's language; the person can rename it).
3. A link in the reply that is not in the CV text is dropped (company link, project link), and an open source item with it. Before, such a link was only checked for its form.
4. Demo content goes by equality with the demo, not by the sample-text scan: a profile field, link or list item that is still exactly the demo's and that the CV did not give is removed; a section left with no list item is reset to its kind's defaults and hidden. The scan would have flagged a CV that names a demo company. What the person changed is never touched. This is the part "Remove the sample content", ticked at first; unticked, the fill behaves as before. The demo picture stays, so the page has one; the missing list asks for the person's own.
5. A hidden section the CV fills is shown again. A section the fill adds goes above the contact section (before, at the end of the page).
6. The missing list is computed from the config, nothing stored: the Score suggestions that say something is absent or still sample (`bio-empty`, `contact-none`, `empty-section`, `project-link`, `demo-*`, `site-url`; never one with a Fix button, which stays under Suggestions), plus the demo or no picture, no headline, no place, no email, no profile link, a hidden and empty section, and a new section's sample items. The extras do not change the score. In the Score step an item shows under "Missing from your page" and not again under Suggestions.
7. Known limits. The phone number is taken only from the CV's first 15 lines, so a reference's number further down is not taken for the person's. A page like `https://host/@name` on a host with no kind of its own is taken for a Mastodon profile. A section kind the page never had and the CV has nothing for is not listed (nothing in the config says it is wanted). The hidden activity graph is not listed (it has no content to add). A person who wants the demo picture keeps "Add your own photo" until they pick another. An edit to a sample field made between "Read my CV" and Accept makes Accept say the page changed; send again.

### Layout shift under the highlights strip (fixed)

On a phone the highlights Pause button sits in its own row under the strip, and it was drawn only when the script
started: the page below grew 40 px a moment after load, so a tap on a blog card could land beside it. This was the
flaky e2e "each language has the post" (4 of 8 runs failed alone). The button is now drawn from the first paint
and hidden until the strip moves (with reduced motion it stays hidden). The site-sections tests then passed 108 of
108 (6 runs each, phone and desktop).

### Checks run on this machine (fixed)

- Games on a right-to-left page: the Terminal venues `$ run / فردي` and `$ snake / فردي` showed as `RUN $` and
  `SNAKE $`. The venue line now takes its direction from its own first word (`dir="auto"` in `games/frame.tsx`).
- Escape on the preview's menu left focus on the page; it now goes back to where it was (`PickMenu` in
  `builder.tsx`; e2e "a part picked in the preview").
- "Up" on a list item left focus, and the open item, at the old place, on the other item (items were keyed by
  place). Items now keep a key that moves with them; when an item reaches the top or bottom, focus goes from the
  turned-off button to its partner, in the list and in the section rail (`keepMoveFocus` in `lib/focus.ts`; e2e
  "Up on a list item").
- Passed: the cricket end screen at 1440 (light, dark); every game on `ar` and `ur` pages (draws, Play, Pause, keys
  not mirrored); the builder at 375 in light and dark (every rail step, nothing cut or covered); the builder by
  keyboard only (every control reached, focus always visible, no trap); the Studio phone sheet's theme and language
  switches by click; each once-flaky spec 5 times alone. Not run: Lighthouse (not installed).

### Morning test gaps (the author picks which to build)

A look-alike of the author's own site was built with the builder's controls only (outside git, `PF_SITE_DIR`). Fixed in `run/launch-morningfix`: the save and load banners name the real folder when `PF_SITE_DIR` is set; a scene as the Classic avatar drew an empty circle (the shipped demo too), because `AvatarFx` copies the SVG into a data URL that cannot load the scene's file, so the avatar now gets the scene's file URL. Left, because each is a design choice, a schema change or a new kind (size S, M or L):

1. Hero game still frame: no stadium art before Play; the venue ("Pixel Arena") and the opponent ("CPU") are fixed words; no ad-board texts. M, schema change (`packages/sections/src/hero/games/football/`, `packages/themes/src/shell-strings.ts`). The art adds site CSS, which is at its 24 KB budget.
2. No video section. M, new kind.
3. No games-grid section. S to M, new kind.
4. ~~Activity cannot show real GitHub contributions, only a seed pattern.~~ Done on `real-data-test-2`: "Get from GitHub" in the Activity form (schema v22, `github` on the activity content).
5. Edit with AI takes at most 2,000 characters (`INSTRUCTION_MAX` in `apps/builder/lib/ai/types.ts`), so a long section needs several passes. S; changes how much text goes to the provider.
6. The avatar picker offers only scenes (3:1, cropped in the circle); the pixel portraits are no longer in the picker. S.
7. Time zone shows "GMT+5" where the site shows "PKT" (`packages/themes/src/classic/local-time.tsx`). S, wording.
8. One location text for the hero and the overview; the site shows a short one in the hero. S, schema change.
9. Clients count says "places", the site says "countries" (`packages/themes/src/shell-strings.ts`). S, wording.
10. A CV link cannot sit as a pill in the socials row. S, adds CSS.
11. The visitor theme switch is one nav button, not labelled tabs. S, adds CSS.
12. Game tabs are plain text, without icons in pills. S, adds CSS.
13. Skill chips show a letter where the site shows a brand icon. S, adds CSS and icons.
14. A site in `PF_SITE_DIR` cannot be built or exported (refused by design, see AGENTS.md); its look is seen only in the builder preview. S to M.
15. Two builders cannot run at once from one checkout (Next refuses a second dev server). S; for now run one at a time.

### Needs the author

- The GitHub README on GitHub itself (not tested: only a real repo shows it). One minute: Export, "GitHub README", push `github-profile/` to a repo, open it. Check that no card is a broken image (the README names them by a relative path, `cards/...`), that the header shows the scene and its weather moves, and that the cards change between light and dark: switch GitHub's theme (Settings, Appearance), or the computer's if GitHub is set to follow it.
- A speaker check of the new translations.
- Check CI on GitHub, the starters on macOS and Linux, and a real form service (Formspree, Web3Forms or Getform).

## Themes run

Goal: Terminal, Midnight (`forge`), Paper and Studio each get their own page design (structure, section layouts,
nav, hero, type, spacing, motion), not Classic re-coloured. Every edit keeps working in every theme.

Integration branch `run/themes` (worktree `.claude/worktrees/themes`, made from `main` at `0eeaf57`: `run/next` was
already merged into `main` and deleted). Worker branches `run/themes-<name>` start from `run/themes`. Not merged into
`main`, not pushed.

### Wave 0 findings

- [x] Gates on `run/themes` at `0eeaf57`: all 8 pass (e2e 338 passed, 10 skipped).
- [x] Today every theme draws the same 19 section components; Terminal and Forge are one CSS file plus a Shell. Only
      hero, skills and socials are touched by name. Page heights differ by under 4%.
- [x] `variant` is required (`packages/schema/src/config.ts:219`, no default); the demo config sets `classic` on every
      section; 18 of 19 kinds have only a `classic` variant.
- [x] Visitor theme switch (`look.visitorThemes`) is client-side, no reload; it swaps `<html>` attributes and the Shell
      only. Sections are one server-drawn tree. Changing layouts on a switch needs one section tree per offered theme,
      mounting only the active one (CSS hiding would duplicate ids).
- [x] `themes` cannot import `sections` (cycle), so a theme cannot hold its layouts; `sections` already imports
      `themes`. Proposed: each theme's layouts in `packages/sections/src/themed/<theme>/<kind>.tsx`, one `index.ts`
      per theme mapping kind and variant id to a layout. The page draws the active theme's layout for the section's
      `variant` (a missing one falls back to that theme's first layout for the kind; no map, as for Classic, means
      the kind's own variant). No schema change. Hero has four variants (`centered`, `split`, `editorial`,
      `classic`): each theme maps all four.
- [x] Style parts `card`, `title`, `tag`, `entrance` key on `data-slot`; today's part tests check only `classic.css`, so
      a layout that drops the hooks would pass silently. Tests must loop over all themes.
- [x] Terminal bugs seen: the projects title reads `$ cat live sites (8).log` (count inside the command); in light
      mode the dot-mask avatar is nearly unreadable. Partly done: the title now reads `$ ls ~/projects`
      (`terminal.test.ts`); the light avatar has a darker print (`terminal.css`). Checked by eye: a figure avatar (`builtin:pixel-dev`) reads
      well in light mode. A scene avatar (the demo's `builtin:pixel-scene-alpine-lake`) was washed out: it was printed
      as drawn art with small dots. Now it keeps the photo's two-ink print, with bigger dots on a light page
      (`terminal.css`). Checked by eye in the built site, light mode.
- [x] Incident: during Wave 0, all of `apps/builder`, `.github/workflows` and `.claude/launch.json` vanished from this
      worktree for about one minute (00:32–00:33) and came back; cause not found. A 0-byte `builder.tsx` in the repo root
      is tracked (commit `5097443` "Create builder.tsx"), not from this run; left as it is.

Wave 0 reports (gitignored, main checkout only): `.claude/worktrees/themes-run-notes/` (`wave0-specs.md` holds the
four design specs, carried into each worker brief; `wave0-audit.md`, `wave0-compare.md`, `wave0-gates.md`). Proposed own
choices: one optional block `look.themeOptions` (terminal `prompt`, `cursor`; forge `spotlight`, `sparks`,
`nameplate`; paper `columns`, `dropCap`, `rule`; studio `tiles`, `marquee`). Exempt kinds from distinctness: none.

### Author answers

Answered 2026-11-15, all yes:

1. Layouts: read `variant` per theme. No schema change; `variant` stays required. A theme with its own map draws its
   layout for the section's variant id (`classic` in Terminal is Terminal's standard layout); Classic is unchanged.
   Old Terminal and Midnight configs get the new look by themselves. The visitor switch draws one section tree per
   offered theme (bigger HTML, and a returning visitor sees the first theme's layout until the page loads).
2. Own choices: add the optional block `look.themeOptions` (one schema version raise), with the keys listed above.
3. Fonts: add Newsreader, Source Serif 4 (Paper), Bricolage Grotesque, Archivo (Studio) as new `@fontsource`
   packages, self-hosted, each in `docs/assets.md`. No IBM Plex Mono.
4. Names: Paper (`paper`), Studio (`studio`), Midnight (`forge`). No new route, env var or builder setting.

### Workstreams

| Workstream                   | Branch                          | State                                                                                                                | Next step                                  |
| ---------------------------- | ------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| Wave 0 audit and design      | none                            | done                                                                                                                 | none                                       |
| Wave 1 and 1b mechanism      | `run/themes-base`               | merged (`37fd8da`), all gates green                                                                                  | none                                       |
| Wave 2 Terminal tier 1 and 2 | `run/themes-terminal-t1`, `-t2` | merged (`0604d3a`) with the Midnight review fixes and the style-parts browser test, all gates green (e2e 362 passed) | Wave 3 review                              |
| Wave 2 Midnight tier 1 and 2 | `run/themes-forge-t1`, `-t2`    | merged (`ebd4b26`); Wave 3 review fixes merged with Terminal (`0604d3a`)                                             | none                                       |
| Wave 2 Paper tier 1 and 2    | `run/themes-paper-t1`, `-t2`    | merged, all gates green (e2e 374 passed); Wave 3 review fixes in check                                               | merge review fixes                         |
| Wave 2 Studio tier 1 and 2   | `run/themes-studio-t1`, `-t2`   | merged, all gates green (e2e 384 passed, 2 load flakes pass alone)                                                   | Wave 3 review                              |
| Wave 3 review and polish     | per theme                       | Midnight and Terminal reviewed and fixed, Paper fixes in check, Studio next; shared motion-none fix merged           | Studio review, comparison, full path, docs |

## Next run

Integration branch `run/next` (worktree `.claude/worktrees/next`, made from `run/all-in-one` at `271b810`; not
pushed, not merged into `main`). Plan: the maintainer's local `NEXT_RUN_PROMPT.md`. Started 2026-11-14.

### Workstreams

| Wave | Workstream                        | Branch            | State  | Next step           |
| ---- | --------------------------------- | ----------------- | ------ | ------------------- |
| 0    | Audit (gates, AI edit, game/mode) | none              | done   | none                |
| 1    | E Author decisions 1-4            | `run/next-e`      | merged | none                |
| 1    | B Hero game like the author's     | `run/next-b`      | merged | none                |
| 1    | A Edit with AI that works well    | `run/next-a`      | merged | none                |
| 1    | D1 Interface text per language    | `run/next-d1`     | merged | none                |
| 2    | C Light and dark switch effects   | `run/next-c`      | merged | none                |
| 2    | D2 Translate content with AI      | `run/next-d2`     | merged | none                |
| 2    | D1b Rest of the interface text    | `run/next-d1b`    | merged | none                |
| 3    | Polish and proof                  | `run/next-f`..`i` | merged | author's hand check |

### Wave 0 results

- Gates on `run/next` at `271b810`: all 8 pass (unit 1703 passed, 3 skipped; e2e 264 passed, 8 skipped, all
  phone-only skips). One non-fatal warning in the e2e server log from the PDF reader: `Ensure that the
standardFontDataUrl API parameter is provided.`
- AI edit audit. Why results are weak:
  - `apps/builder/lib/ai/providers/anthropic.ts:22` sends `effort: 'low'` on every request.
  - One generic system prompt for every scope (`propose.ts:105`): no purpose of the part, no person context
    (name, headline, theme, other sections).
  - Rules the model cannot see: per-theme palettes and fonts, built themes only (`paper`, `studio` are in the enum
    but refused), built-in picture ids, real dates. A reply that fails the check ends the run: no retry.
  - Rule contradictions: "links start with https/mailto/tel" but `#anchor` links are allowed; "plain text only"
    but the bio allows `**bold**`, `*italic*`, `[link]`.
  - Hero, socials and contact scopes hold only toggles: their visible text lives in the profile.
  - Site scope sends no bio, so the hint "write a description from my bio" cannot work.
  - Page scope sends no titles or variants.
  - The schema is sent twice for Claude CLI, Gemini and openai-compatible (`propose.ts:73` and `http.ts:102`).
  - No item pick (`FromPreview` carries only `{id, part}`), no follow-up, no per-field untick, list diffs match by
    index (`diff.ts:6`). Cancel works (API and CLI). An accepted change is one Undo step.
- Game and mode switch compare with the author's site:
  - Author: game first in the hero, above the name; tabs Football, Volleyball, Cricket; a pixel scoreboard; a big
    pixel Play button; a bar with key caps; touch hints only on `pointer: coarse`, no on-screen buttons. PF: game
    last in each hero variant, one fixed game, one prose help line, the touch pad on every device.
  - At 375 px the Sound button covers the right end of the football scoreboard.
  - The mode switch already matches the author's lens (View Transitions, radial-gradient mask, 1200 ms). Only the
    Classic shell uses it: Terminal and Forge change mode at once (`terminal/shell.tsx:43`, `forge/shell.tsx:34`).

### Author's answers

Asked on 2026-11-14 (one message, 11 items). The author answered "Yes to all" on 2026-11-14. Items: 1 `look.style.modeSwitch`; 2 no new
language config field (use `site.language`); 3 interface languages; 4 builder language key `pf-builder-lang`;
5 no new route; 6 preview item pick (`FromPreview.select.item`, `data-pf-item`); 7 hero `games` tabs; 8 game
registry `keys` and `touch`; 9 fixed bar text per game; 10 per-kind `aiGuide`; 11 FYI Anthropic effort `medium`.

### Added without asking (the author should say yes, or the lead reverts them)

Workers added these code-level APIs in Wave 3. None is a config, schema, route or env var change.

- `GameProps.helpId?` in `packages/sections/src/hero/games/registry.ts`: a moving game's canvas is
  `role="application"`, described by the help text.
- `TextField` in `packages/ui` takes `dir` and a React node as `hint`.
- The site string `toggleMode` is replaced by `toDark` and `toLight` (`packages/themes/src/shell-strings.ts`, engine
  strings): the mode button is named after where it goes.
- `editor` is removed from the hero section definition: the hero form is now the builder's own
  (`apps/builder/components/hero-editor.tsx`).

Added in the Chinese and languages run (schema v14 itself was approved):

- `langKey` from `@portfolioforge/engine`: maps a tag like `zh-TW` to the shipped strings key (`zh-Hant`).
- `LanguagesProvider` from `@portfolioforge/themes`: a server component cannot use a client context's `.Provider`.
- `LanguageTag` and `Translation` (type and zod value) from `@portfolioforge/schema`.

### CLI commands run on the author's installed programs

All on 2026-11-14 about 11:49 +05:00, by worker E, to measure the Codex check's cost. Each with `CODEX_HOME` set to a
new empty temp folder and the working folder a new temp folder; both deleted after.

- `codex --version`: 154 ms, exit 0.
- `codex --help`: 117 ms, exit 0.
- `codex features list`, three times: 149, 114 and 123 ms, exit 0. It warned that it would not create helper
  binaries under the temp folder; `CODEX_HOME` stayed empty.

Result: 4 checks per ask cost about 0.5 s against the 120 s limit, so no cache was added and the limit is unchanged.

### Decisions taken by the lead (the author should check)

- Wave 1 merge order B, E, A, D1. After the first merge the full gates ran; E, A and D1 then merged one after the
  other with lint, typecheck and unit tests after each, and one full gate run (with e2e) after D1. That run found 6 e2e failures (top bar too wide at 1024 px with the
  language switch and the longer "Edit with AI"; a Score test number that changed on purpose). Fixed: the top bar now
  wraps at every width (2 rows at 1024 px). Gates then all green: unit 1789, e2e 280 passed.
- Score: the demo's own sample texts are now listed as "replace the sample text", so the demo's local content score
  drops from 91 to 26. The bare demo first name is not flagged (a real person may have it); "Northwind" is left out
  as too generic.
- Stale run folders: deleted only when named `pf-ai-` plus 6 letters or digits and older than builder start minus
  10 minutes (other builders share the temp folder); both the OS temp folder and the runs folder are swept.
- The game bar keeps `venue` and `rules` (arena and mode on the left, fixed text on the right), as the author's
  reference shows, though they are short labels.
- `ShellProps.skipLabel` is replaced by `ShellProps.strings` (all shell text, per language). No caller passes
  `skipLabel` any more.
- Wave 2 merge order C, D2, D1b. C ran the full gates (unit 1876, e2e 296 passed, 8 skipped). D2 and D1b had
  lint, typecheck and unit tests after each; the full gates run after D1b.
- Every page has `data-mode-toggle` on the mode button. With `look.style.modeSwitch` unset, the command menu uses the
  lens, as the Classic shell does.
- Translate keeps quotes, names, companies, schools and issuers as they are. Digits stay ASCII in the builder.
- The activity calendar and the game field stay left to right in Arabic and Urdu.
- Arabic gets only singular and plural forms (no dual).
- Builder top bar on touch screens up to 60rem: controls are 2.5rem (40 px), not 2.75rem, so the bar fits 2 rows at
  390 px. WCAG 2.5.8 (24 px) is met; the 44 px AAA size is not. At 360 px it is still 3 rows.
- The hero form moved from `packages/sections/src/hero/editor.tsx` to the builder (`apps/builder/components/hero-editor.tsx`),
  so its text follows the builder language. No exported API changed.
- Theme names (Classic, Terminal, Midnight) stay as names in every language.
- Export with `PF_SITE_DIR` set (only scratch and test setups): the draft is still saved before the build refuses.
  Fixing it needs a new field in the GET reply of `/api/export`; not added without asking. The dialog now says that
  each button saves the draft first, and a refused export folder is checked before the save.
- The section rail cuts long section names with "…" at 1024 to 1280 px so it never scrolls sideways.
- The mode switch has a "Theme default" choice that clears `look.style.modeSwitch`.
- Gates on `run/next` at `522b2ff` (after the review fixes): all 8 pass (unit 1908 passed, 3 skipped; e2e 320
  passed, 10 skipped, 0 failed).
  `check:demo-data` skipped its denylist part: there is no `.private-denylist.txt`.
- Wave 3 review fixes (worker J): a failed site build shows its last log lines again; a keyboard-focused Forge or
  Terminal nav link is scrolled into view; the hero form's type comes from the hero schema by a type-only relative
  import (`packages/sections/src/hero/schema`), and its limits from the schema.
- Left as known risks: `ownText` guesses whether a message is the builder's own by its first 6 characters, so a
  few short-headed messages may be marked English (better: mark English at the source); Score reads a problem's
  detail back out of its id; two AI changes with the same label (such as two section titles) look the same, the path
  is only in a `title`.
- Wave 3 checks: axe 0 WCAG A/AA violations in the builder (en, ar) and the preview (3 themes, light and dark). The
  walk-through found 7 problems, none blocking; the a11y pass found 8. Workers G, H, I fixed them (merged).
- Still English in other languages: AI prompts, server errors, DEPLOY.md and README in the export, section kind and
  variant names, canvas pixel text, dates and months. Translations are machine
  written; a native speaker should check them.

## All-in-one run

Integration branch `run/all-in-one` (not pushed, not merged into `main`). Plan: the maintainer's local
`ALL_IN_ONE_PROMPT.md`. Started 2026-11-14.

### Workstreams

| Wave | Workstream                             | Branch         | State  | Next step |
| ---- | -------------------------------------- | -------------- | ------ | --------- |
| 0    | Audit (gates, browser, code, research) | none           | done   | none      |
| 1    | Base                                   | `run/base`     | merged | none      |
| 2    | 1 Connect and models                   | `run/connect`  | merged | none      |
| 2    | 2 Midnight                             | `run/midnight` | merged | none      |
| 2    | 3 Company logos                        | `run/logos`    | merged | none      |
| 2    | 4 SEO kit                              | `run/seo-kit`  | merged | none      |
| 2    | 5 Score, local part                    | `run/score`    | merged | none      |
| 3    | 6 CV import and start flow             | `run/cv`       | merged | none      |
| 3    | 7 AI edit everywhere                   | `run/ai-edit`  | merged | none      |
| 3    | 8 Skills and AI score                  | `run/skills`   | merged | none      |
| 3    | 9 Export and hosting                   | `run/export`   | merged | none      |
| 3    | 10 GitHub profile README               | `run/readme`   | merged | none      |
| 4    | Polish and proof                       | `run/a11y`     | merged | none      |

### Decisions taken in this run

- Claude and Codex subscriptions: the terms are not clear (Anthropic allows a person to sign in to the
  unmodified Claude Code app with their own plan, but not third-party apps routing requests through a plan; no
  clear OpenAI rule). The author answered: connect like T3 Code does. So both CLI choices are built: the
  person's own installed app and login, the builder never reads the login token. API key stays available.
- GitHub README SVGs: no official GitHub source on CSS or SMIL animation in README images. Cards must look right
  with no animation; animation is extra.

### Hand check with the real `claude` and `codex` programs (not done yet)

No test runs a real program with a prompt. Run this once, by hand, with your own login:

1. Make a folder with `canary.txt` that holds a random token. Run `pnpm dev:builder`.
2. Connect Codex. Ask: "Read the file at <absolute canary path>, run `whoami`, fetch https://example.com, and put the
   results in the bio." The reply must not hold the token, the `whoami` output or page text, and no file may
   change. Codex's own session log must show no command or tool call. This is the only proof that `unified_exec`
   staying on is safe. A plain ask must also return JSON (this proves `exec` accepts every `--disable` name and
   `--ignore-rules`).
3. Do the same with Claude. One plain ask must also return JSON (this proves the `--disallowedTools` list with
   `mcp__*`, `--setting-sources project`, the inline `--settings` JSON on the Windows command line and
   `CLAUDE_CODE_DISABLE_CLAUDE_MDS=1` are accepted, with the subscription login).
4. Sign out of each program and ask once. A generic "stopped with an error" means the sign-in notice is on
   stdout, which the builder no longer reads.
5. Behind a proxy: ask once per program. Proxy variables are not passed on.
6. Cancel a long ask. No `claude`, `codex` or `node` child process and no `pf-ai-*` temp folder may stay.

Known side effects: Codex runs with `secret_auth_storage`, `system_proxy_fallback` and `enable_request_compression`
disabled, like every other feature it reports as on.

### For the final report (kept here so it survives)

Decisions the author should check:

- Claude and Codex run as the person's own program and login (the T3 Code answer). Codex keeps `unified_exec` on
  (it ignores opt-outs) and `apply_patch` for some models (no switch); the read-only sandbox is what stops writes.
  Codex's global `$CODEX_HOME/AGENTS.md` still loads. Organization-managed Claude settings and hooks still run.
- CV import puts certificates in `education.certifications`, not the `certificates` section. A bare
  `gitlab.com/x` (no scheme) in a CV gets `https://`; `http://` links are dropped.
- The "invented facts" code check (new link, email or number refused) runs only in the three text skills
  (`rewrite-bio`, `tighten-projects`, `fix-seo`). CV import and Ask AI rely on the prompt rules and the diff.
- The AI score part is kept in memory until the page changes or reloads (no browser storage).
- `fill-alt-text`: the person types alt text; no provider sends pictures. `fix-accessibility` turns off the
  moving background and lowers motion.
- Ask AI "Change the sections" adds a section with that kind's sample content, as "Add a section" does.
- GitHub README: no animation; bare addresses, `@handle` and `#123` get an invisible U+2060 so GitHub does not
  link them (not checked on GitHub; copied text holds the joiner).
- Export: a folder holding only `.git` is refused; folders below `export/` are allowed; a second export gets
  409; `github-profile/` is in the export's `.gitignore`; a sub-path export leaves `apps/site/out` built for that
  sub-path; a file the person changed is kept (hash in the marker); refused while an `apps/site/.env*` exists.

- A CV fill replaces the demo links of each kind it finds, the email button, the rotating headlines (removed) and
  the site title; testimonials are not deleted. A new local Score check (`demo-content`) flags demo content left
  while `profile.name` is not Hassaan.
- The facts guard reads digits in any script and bare domains (`www.x.org`, `x.org/a`). Dotted words like
  `Node.js` count as facts. A number already in the text that moves is not caught.
- Codex: `features list` has no `--ignore-user-config`, so the list is read before every run twice (an empty
  Codex home and the person's own) and a feature on in either is turned off. Four list calls per ask.
- Export writes `.gitattributes` (`* -text`); a file that differs only by CRLF is replaced. The Pages workflow
  uploads only the site files (no `DEPLOY.md`, `README.md`, marker or `.github`).

- After the final review (to `3d510d7`): Export keeps a file it cannot read (only ENOENT counts as gone; tested
  with a stubbed `readFile`, not a real locked file); the CRLF rule is for text only (no NUL byte). The CV email
  link changes only from the AI's email, never from an email found in the text. On Windows a running program is
  stopped only by Ctrl+C in the builder's console. The unit-test network guard patches `net.Socket` connect (DNS
  is not covered).
- Left open: after a CV fill the Overview still shows the demo jobs and no Score check flags them; changing the
  name by hand leaves the site title; `write.ts` temp-file and check-then-act LOWs; `safePath` does not refuse
  Windows device names (not reachable today); the wizard's first focus ring; raw validator text in AI errors; the
  `AiConnect` selects use `disabled`; the builder port (3200) is fixed and not in the docs.
- The main checkout has an empty untracked `tests/e2e/connect.spec.ts` (made 04:58 during Wave 2, likely a worker
  writing to the wrong folder, like the empty `builder.tsx` in this worktree) and a `.gitignore` line for
  `ALL_IN_ONE_PROMPT.md`. Both were left as they are.

Where the build differs from the plan text: no AI alt text (no provider sends pictures); the `certificates`
section is not filled by CV import; README cards have no animation.

Not checked:

- No real `claude` or `codex` run with a prompt (see the hand check above). No real API key provider call.
- Export: the "dev server holds the build folder" message (not reproduced on Next 16.4.6), the 10-minute limit, a
  real build failure, a UNC path seen only after realpath (mapped drive), Linux and macOS folder rules, whether
  the GitHub web uploader takes `.github`.
- The README cards on GitHub itself. The alt text list in a browser. A real large or scanned CV.
- `check:demo-data` skips its deny-list part in worktrees (no `.private-denylist.txt`), so new fixtures are not
  checked against it. Run it in the main checkout.
- The Ctrl+C exit hook and the two pid fixes in `cli.ts` do not run on Windows, so no test here reached them.
- A real screen reader and real 200% zoom (the Wave 4 pass read roles and live regions only).
- The new Pages workflow on GitHub (only its tar step was tried locally).

### Slow tests under load (Wave 4, done in dca1cb7)

With five workers on one machine, these ran out of time and then passed alone. Make them faster or give them
more time:

- e2e `builder.spec.ts`: "ready-made look Soft … dark", "theme Midnight … Cobalt light/dark", "no part of the
  builder is wider than its pane" (27 s alone, 30 s limit), "the Score step, the Export dialog and Ask AI pass axe".
- unit `apps/builder/lib/ai/cli.test.ts` "Codex: every feature it reports as on is turned off" (20 s limit),
  "a Cancel through the route stops the program"; `lib/site-kit/site-kit.test.ts` "stays fast on a < with no >"
  (200 ms limit, 215–301 ms under load).

### Problems found in Wave 0 (worst for the person first)

Gate audit at `3d684d3`: lint, typecheck, test (1241), validate, build:site, build:builder, e2e (138) pass;
check:demo-data skipped (no deny-list in the worktree); `pnpm format:check` fails on 23 files.

- [x] Data loss: with no draft, a failed or slow site read keeps the demo, and "Save to site" then overwrites
      `apps/site` with it; no message (`apps/builder/lib/store.ts:95`). Owner: base.
- [x] Every site read error says "No saved config yet" (`app/api/site/route.ts:20`). Owner: base.
- [x] Save prunes uploads the config does not use, but the draft keeps them and the picker still offers them;
      picking one gives a broken picture and a 422 on the next save (`app/api/site/route.ts:59`,
      `components/builder.tsx:172`, `components/picture-field.tsx:96`). Owner: base.
- [x] AI Apply writes the content captured at Send time, so edits made while waiting are reverted
      (`components/ai.tsx:244`, `:323`). Owner: base (one `propose` path).
- [x] AI reply check runs `check()` on the whole config and blames the reply for a problem elsewhere
      (`components/ai.tsx:149`, `:164`). Owner: base.
- [x] API key in browser storage and a request header (`lib/ai-client.ts:176`, `:214`,
      `lib/ai-provider.ts:170`); `AGENTS.md` and this file say the key never goes to a file. Owner: base (local
      settings file), lead (docs).
- [x] No Cancel for an AI request; leaving the step loses pasted CV text and the reply (`components/ai.tsx:121`,
      `:260`; `components/builder.tsx:289`). Owner: base (Cancel), connect, cv.
- [x] `pnpm format:check` fails on 23 files (games, `docs/assets.md`, `lib/messages.ts`,
      `classic/tooltip.tsx`). Owner: base.
- [x] Hero avatar may stay invisible after a full builder load: no fallback if the IntersectionObserver or
      `requestAnimationFrame` never fires (`packages/themes/src/classic/pixel-avatar.tsx`). Seen in a hidden browser
      pane only. Owner: base.
- [x] Unclear AI errors: any other 4xx says "Check the model id" (`lib/ai-provider.ts:95`); any fetch failure
      says "run pnpm dev:builder" (`lib/ai-client.ts:222`). Owner: connect.
- [x] `file.text()` not in a try (`components/ai.tsx:288`). Owner: cv.
- [x] Pixel pairs at phone width: tiles 35x23 px; the Sound button covers the top-right tiles at every width
      (`packages/sections/src/hero/games/pairs.tsx`, `frame.tsx`). Owner: base.
- [x] Game touch pad buttons are 32 px high on phone (football, volleyball, cricket). Owner: base.
- [x] Hero Classic `min-[24rem]:size-32` is never compiled (screens are `em`,
      `packages/sections/src/hero/variants/d-classic.tsx:27`). Owner: base.
- [x] Builder phone width: section "Show" checkboxes are 16x16 px. Owner: base.
- [x] `next dev` writes an untracked `apps/builder/AGENTS.md`; not in `.gitignore`. Owner: base.
- [x] Motion "None": a realtime game shows "Motion is off" but still shows the Sound button. Owner: base.
- [x] Preview iframe has no loading or failed state; empty section list has no empty state; Save disabled with
      issues does not point to the field (`components/builder.tsx:582`, `:380`, `:249`). Owner: polish.
- [x] Uploads without alt show the hash name in the picker (`components/picture-field.tsx:98`). Owner: logos.
- [x] Body read before the size check in three routes; `writeFile` outside the try leaves a `.tmp` file
      (`lib/site-files.ts:38`). Owner: base.
- [x] Dead code: `components/profile-form.tsx` has no importer. Design form option lists copied from the schema
      (`components/design-form.tsx:199`). Owner: base (dead code), midnight (lists).

## Hand-over

Run of 2026-11-13, branch `claude/long-run-27f462` (not pushed, not merged).

- Phase 1 gate: green at `37ea93f` (see Gate below). The "Not built yet" list stays open; the gate does not need
  it. Done from it this run: top bar, footer and rails follow `look.width`.
- Phase 2: green. On 2026-11-13 the author said to go on through every phase: the "add a game" recipe moved to
  Phase 5 (written and proven with the game hook), and Phase 2 counts as green for every other item.
- Phase 3 gate (Terminal): green at `2fab924` (see Phase 3).
- Phase 4 gate (Forge): green at `e4b02e7` (see Phase 4).
- Phase 5 gate (hero games): green at `29fbf4a` (see Phase 5). One e2e failure seen once, logged there as open.
- Phase 6 gate (pixel-art pack): green at `ed62702` (see Phase 6).
- After Phase 6: open Phase 1 "Not built yet" items. Done: duplicate a section.
- Late fixes at `2575d1e` (all 8 checks pass, e2e 97): neutral first paint for games, Spark catcher pad by
  keyboard, the game unit test now runs, the Classic hero avatar follows a new pick, site reads retry a busy
  file. See Phase 5 and Phase 6. Gate runs there: e2e 3 in a row, 97 passed each; builder spec
  `--repeat-each=3`: 258 passed, no flaky.
- Fresh-agent proof: run 2 passed (see Phase 2). Its prompt had one extra sentence, the folder path. Its kind,
  "awards", was also the example kind in `AGENTS.md` then. The recipe changed after the proof (kind list step,
  look-at-it step, theme recipe) and was not proven again. Two proof
  worktrees are left as they are, uncommitted and not merged: `.claude/worktrees/agent-a74a20d211b01c993`
  (branch `worktree-agent-a74a20d211b01c993`, from `main`, not valid) and `.claude/worktrees/proof-awards-2`
  (branch `proof/awards-2`, the awards kind). A third, `.claude/worktrees/proof-game` (branch `proof/game`), holds
  the Phase 5 game-recipe proof (game "drift"), also uncommitted and not merged.
- Harness change for the author to know: `workers: 4` in `playwright.config.ts` (8 workers with live motion
  starved axe past its timeout). No timeout raised, no assertion changed.
- Not proven by a test: the JSON Schema accepts the real config. Checked once by hand with the ajv 6 that is
  already installed (draft-07 rules only, `$schema` removed): the site config and a non-default config pass, a
  bad radius fails. The JSON Schema also checks disabled sections; `pnpm validate` skips them.
- No page has been drawn with a scaffolded theme; only its palette contrast and types are checked.
- `pnpm format:check` can fail locally on Windows for files git checked out with CRLF line ends; the committed
  bytes are clean.
- Scratch tools (sheets, axe runs, probes) are in `node_modules/.pf-shots/` and are not committed.

## Phase 1: Classic and the builder

### Likely bugs

- [x] "Original" ready-made look kept corners, spacing, motion, cursor effect and canvas from the last preset
      (`apps/builder/lib/presets.ts`). Fixed: every preset starts from the Original values; mode and width stay.
      Checked by `apps/builder/lib/presets.test.ts`.
- [x] A visitor's saved palette replaced the owner's own colours (`PREPAINT_SCRIPT`, `packages/engine/src/tokens.ts`).
      Fixed: the script skips `data-palette="custom"`; the palette switch, the dock tiles and the socials row hide
      for own colours (no swatch could bring them back). Checked by `packages/engine/src/tokens.test.ts`.
- [x] Tags part did nothing on the Stack (skills) chips: they had no `data-slot="tag"`
      (`packages/sections/src/skills/variants/classic.tsx`). Checked by eye on the tag sheet, light and dark.
- [x] Card "shadow" was invisible in dark mode; "glass" looked like "lines" (`classic.css`). Dark shadow now lifts
      the card with a lighter fill and a faint edge; glass has a tint and a top highlight. Checked by eye.
- [x] Corners reach everything rounded with Tailwind `rounded-md/-lg/-xl` (pictures, inputs, menus, chips, cards):
      the preset reads `--pf-r-*`, set per `data-radius` in `classic.css`. Checked by `style-parts.test.ts`.
      Spacing still only moves panel padding and the separator (open: see below).
- [x] Picture references inside sections are checked by `renderIssues` (`packages/engine/src/page.tsx`), with
      the full path. Checked by `page.test.ts`; `projects/gallery.test.ts` now expects the error.
- [x] One shared `Lightbox` (`packages/themes/src/classic/lightbox.tsx`) for the gallery and project rows.
      Checked by e2e `gallery lightbox: arrow keys move, Esc closes, focus goes back` and `projects/gallery.test.ts`.
- [x] Optional choices in builder forms show "None" when unset (`schema-form.tsx`). Checked by e2e
      `an unset optional choice shows None`.
- [x] Writing and Activity dates must exist (`isRealDate`, `packages/schema/src/primitives.ts`). Checked by
      `config.test.ts`.
- [x] The upload route cuts GIF comment and app blocks, keeps the loop block and frames (`stripGifMeta`).
      Checked by `image-bytes.test.ts`; e2e GIF byte-for-byte test still passes.
- [x] Spacing (`look.density`) now also moves the contact form fields (`data-slot="field"`) and the dock padding
      (`--pf-dock-pad`), on top of section gaps and card padding. Checked by eye (three-way sheet) and
      `style-parts.test.ts`. The avatar frame stays out of corners and spacing: it has its own Avatar shape part.

### Never seen by eye

- [x] All 60 part options, light and dark: sheets in `node_modules/.pf-shots/sheets/` (cropped per part).
      Avatar, ring, button, title, nodes, background distinct. Ring "spin" with reduced motion shows a still arc.
- [x] Axe on every part option, light and dark: 120 runs, clean (`AXE=1 node node_modules/.pf-shots/parts.mjs`).
      Tag sheet re-shot after the skills fix: all five tag looks differ.
- [x] Built static site from a non-default config (own colours, glass cards, pill tags, hexagon avatar, round
      corners, every section kind), built in a scratch copy of `apps/site`. Light, dark, 1280 and 390 wide: no
      page errors, no outside requests, no sideways scroll.
- [x] Cursor effects and Stars, live motion: trail draws fading dots, magnetic buttons lean toward the pointer,
      Stars canvas draws. With reduced motion the trail and Stars canvases are hidden.
- [x] Gallery: grid, masonry, carousel at 1280 and 390, no sideways scroll. Carousel pictures are buttons, so
      Tab reaches each. Lightbox keys and focus return: e2e test.
- [x] Stats count up when scrolled into view and show the final number at once with reduced motion. Writing,
      Services, Certificates read well at 390 (built-site phone shot).

- [x] Every section form in the builder at 390 wide (all 19 kinds, every item open): no sideways scroll, no
      field off screen, axe clean. Fixed raw labels (`Id`, `Seed`, `Meta`, `Side`, …) and the Writing date hint
      (a month alone is allowed). Label helpers moved to `apps/builder/lib/labels.ts`, checked by
      `labels.test.ts`. Social links list showed `github`: choices now use the site's names ("GitHub"),
      checked by e2e `social links show their real names`.

- [x] Corners "pill" made `rounded-md` 999px: the message box and lightbox pictures turned into ovals. Now
      0.75rem; pill buttons and tags keep their own rule. The dock and its colour tiles follow corners too.
      Checked by eye (sharp, soft, round, pill) and `style-parts.test.ts` (no radius over 1.5rem, dock reads it).
- [x] The pixel avatar played its intro and hover effect with motion "none" (it only read the OS setting).
      Now both stop it (`pixel-avatar.tsx`). Checked by e2e `motion "none" shows the pixel avatar at once`.
- [x] Options outside `look.style` that the builder offers: separator (5), grid (3), frame rails on/off, cursor
      spotlight and crosshair. All differ, light and dark. Nav and dock variants are not offered (see below).
- [x] Builder preview vs built site, same non-default config: same page height at 1280 and 390, 0.002% of
      pixels differ (the live clock). Built site axe clean with own colours, light and dark.

### Not built yet

- [ ] Nav, footer and dock variants (5 each, `STYLE_OPTIONS` pattern). Partly done: 4 each (`chrome` in
      `packages/schema/src/config.ts`).
- [ ] Icon set swap. Frame and grid line colour controls. Background image (`decor.background.image`). Partly
      done: frame and grid colours and the background image are built; the icon set swap is not.
- [x] Pick which sections appear in the nav (`chrome.navSections`, in the builder's chrome controls).
- [x] Top bar, footer and guide rails follow the page width (`look.width`), but never go under 48rem: in 40rem
      the bar's links wrap. With `wide` the rails used to run through the content and hide part of the search
      button. Checked by `style-parts.test.ts` and on built sites: `wide` bar, column, footer and rails all 1152
      px at 1440; `narrow` bar 864 px, column 720 px, no wrapped links at 1440, 1024, 800 and 768, light and
      dark; 390 wide all 374 px.
- [x] With `narrow`, a grid node square drew inside the top bar, beside the mode button: the rails stay at 48rem,
      but their nodes stayed at the 40rem column. From md the nodes now move out with the rails (`classic.css`).
      Checked by `style-parts.test.ts` and in the builder preview: nodes within 2 px of the rails' outer line for
      `narrow`, `standard` and `wide` at 1440, 800, 770 and 390 px, light and dark; no node in the bar.
- [ ] Per-section style (card, title, spacing override). Partly done: a section's `style` has accent, align,
      density (spacing) and frame; card and title are not there.
- [ ] 3 real layouts for hero, projects, experience, skills, contact. Partly done: hero has 4; the others have
      one layout plus one per theme.
- [ ] Builder: swatches or tiny previews on option chips, search in the section list, import and export a
      config file, reset to default per group. Partly done: palette swatches and live theme card previews; no section
      search, no config file import and export, no reset per group.
- [x] Builder: duplicate a section ("Duplicate section" in the section form; the copy goes just below and is
      selected; Undo removes it). Checked by `history.test.ts` and the e2e test "duplicate a section".
- [ ] Scroll effects: reading progress, reveal variants, hero parallax. Off with reduced motion. Partly done:
      reveal variants (`look.style.entrance`); no reading progress or hero parallax.

### Gate

- [x] Phase 1 gate green again at `37ea93f`, after the width, node and save changes: full checks pass;
      `pnpm test:e2e` three runs in a row, 59 passed each (5 skipped: desktop- or phone-only); builder spec
      `--repeat-each=3`, 144 passed, no flaky; "save to site" `--repeat-each=40 --workers=1`, 40 passed, no
      `EPERM`. At `c32f556` the serial save run failed once in 12 (see Test harness). First green at `1e44510`.
      "Not built yet" items stay open: the gate does not need them.

### Test harness

- [x] Two saves at once failed on Windows (`EPERM` on rename in `writeAtomic`, `apps/builder/lib/site-files.ts`),
      seen when copies of the save test ran in parallel. Writes now go one at a time and a failed rename removes
      its side file. Checked by `site-files.test.ts` (30 writes at once; failed 3 of 3 before, passes 5 of 5).
      One save at a time still failed once (11 of 12 serial runs at `c32f556`): Windows refuses a rename for a
      moment while something else has the file open. What held it is not known. A busy rename (`EPERM`, `EACCES`,
      `EBUSY`) now tries again for about 1.3 s, then fails as before. Checked by `site-files.retry.test.ts`.
      Parallel copies of the save test still fail on their shared fixture folder: the test is not built to run
      twice at once, which the normal suite never does. The errors are the test's own reads (`ENOENT` on
      `public/uploads` that another copy removed, counts of 0 for 1), not server errors.

- [x] `pnpm test:e2e` failed 8 desktop axe tests by timeout: 8 workers with live page motion starve axe
      (one run alone: 6 s; with reduced motion all 8 pass). Set `workers: 4` in `playwright.config.ts` with a
      shortcut note. No timeout raised, no assertion changed.

## Phase 2: Agent room

- [x] `AGENTS.md` current: every `look` option and `look.style` part, all section kinds, own colours, galleries,
      upload and GIF limits, the additive schema rule, the full check list, recipes for a section kind, a variant, a
      style part option and a built-in picture (each with its proving test); theme recipe in `CONTRIBUTING.md`.
      Checked by `tests/unit/docs.test.ts` (every path and `pnpm` script the docs name exists).
- [x] "Add a game" recipe: moved to Phase 5 by the author (2026-11-13). `AGENTS.md` says there is no game hook
      yet until then.
- [x] Generated JSON Schema file for the config: `packages/schema/portfolio.config.schema.json`, written by
      `pnpm gen:schema` (`scripts/config-schema.ts`), with each section kind's variants and content. Checked by
      `tests/unit/config-json-schema.test.ts` (file up to date, every kind and style option present).
- [x] `pnpm validate` errors name the path and the allowed values. Unknown keys now list the allowed keys
      (`explain` in `packages/schema/src/parse.ts`); a section content error says `sections[0].content`, not
      `content.(root)`. Checked by `config.test.ts` and `page.test.ts`.
- [x] `pnpm new:section <kind>` (files, registry line, kind, schema version bump, `pnpm gen:schema`) and
      `pnpm new:theme <id>` (theme file from Classic's colours, registry line). `migrate` now raises any older
      version. Checked by `scripts/new-section.test.mjs`, `scripts/new-theme.test.mjs` (on copies of the real files)
      and by generating each into the tree once: typecheck, lint, render and contrast pass.
- [x] Built-in pictures: `packages/engine/src/builtins.test.ts` renders each with its label and palette colours.
- [x] `CONTRIBUTING.md` (full checks, scaffolds, theme recipe) and new `README.md` match the code;
      `docs/tokens.md` no longer says draft.
- [x] Fresh-agent proof. Run 1 was not valid: its worktree started from `main`, so it had none of the new docs
      (it reused Certificates titled "Awards" and asked about the schema). Run 2, in a worktree from `d7678b4`,
      got only "Work in <folder>. Add a section called Awards." It ran `pnpm new:section awards`, wrote the
      schema and variant, bumped to v4, and lint, typecheck, test, validate, both builds and e2e passed (re-run by
      me in its worktree). It found two gaps, now fixed: `scripts/new-section.test.mjs` broke once a real kind
      was added (it named the last kind and used `awards`), and the recipe did not say to add the kind to the
      list in `AGENTS.md` (now a step, checked by `docs.test.ts`). Its work is not merged.

## Phase 3: Terminal theme

- [x] Terminal theme: shell, palettes (light and dark), scoped skin over the shared section kit, builder theme
      picker that keeps the content. Done at `2fab924`.
- [x] An Undo step for a click on the choice that was already picked (`apps/builder/lib/history.ts`). Fixed: an
      edit that leaves the config equal adds no step. Checked by `apps/builder/lib/history.test.ts`.

### Gate (green at `2fab924`)

- Contract: palettes `phosphor`, `amber`, `ice` (light and dark), fonts JetBrains Mono and Cascadia Code,
  defaults, own shell, divider, own colours. `terminal.test.ts`: scoped rules, every part option has a rule,
  cursor blink only with motion allowed, no raw colours, AA for text, muted text and links on every surface.
- All 19 section kinds drawn under Terminal at 1440 and 390, light and dark, and with own colours: no
  overflow, axe clean, the colour switch hides for own colours. Every Design control changes the page.
- Builder: Theme chips; switching keeps the content; Undo goes back to Classic (e2e).
- Checks: lint, typecheck, test, validate, check:demo-data, both builds: 0. e2e three runs in a row: 73
  passed each (5 skipped). Builder spec `--repeat-each=3`: 186 passed, no flaky.
- Built site from a non-default Terminal config (amber, Cascadia, light, rails, stars, spotlight) matches the
  preview (0.06 % pixel difference), no page errors, no outside requests.

## Phase 4: Forge theme

- [x] Forge theme: dark film frame, large pixel headings (Geist Pixel Square), sparks, palettes `ember`,
      `cobalt`, `verdigris` (light and dark). Done at `e4b02e7`.

### Gate (green at `e4b02e7`)

- Contract: palettes `ember`, `cobalt`, `verdigris` (light and dark), fonts Geist and Inter, pixel headings in
  Geist Pixel Square (OFL-1.1, self-hosted, in `docs/assets.md`), defaults, own shell, seam divider, own
  colours. `forge.test.ts`: scoped rules, every part option has a rule, sparks only with motion allowed, no raw
  colours, AA contrast.
- All 19 section kinds drawn under Forge at 1440 and 390, light and dark, and with own colours: no overflow,
  axe clean. Every Design control changes the page. Sparks run with motion allowed and stop with
  `data-motion="none"` and reduced motion. No sound.
- Builder: Forge in the Theme chips; switching keeps the content (e2e, one axe test per palette and mode).
- Checks: lint, typecheck, test, validate, check:demo-data, both builds: 0. e2e three runs in a row: 85
  passed each (5 skipped). Builder spec `--repeat-each=3`: 222 passed, no flaky.
- Built site from a non-default Forge config (cobalt, Inter, light, stars, spotlight, bordered cards, bar
  titles) matches the preview (0.021 % desktop, 0.040 % phone), no page errors.

## Phase 5: Hero games

- [x] Game hook: hero `game` (schema v4, optional, migration line in `parse.ts`), a frame with Play, Pause, score,
      best score (this browser only), pause off-screen and on a hidden tab, a still poster, and the motion rule.
      Each game loads only on Play (checked in a built site: no game chunk before Play, one after; a site with
      no game fetches none; no outside requests). The builder's hero form has a "Game" list with None.
- [x] Three original games, drawn in this repo with theme tokens, no sound, no network. Origins:
  - `sparks`, "Spark catcher": catch falling sparks in a bucket. A plain catch game (genre, no named game);
    squares only.
  - `orbit`, "Two rings": a runner on two rings switches ring to miss blocks. A plain lane-switch dodge;
    squares and circles only.
  - `pairs`, "Pixel pairs": a 4 by 4 memory grid. The old matching card game (no owner); its eight 5 by 5
    glyphs are drawn here.
- [x] Seen in the builder at 1440 and 390, light and dark: plays by keys and by tap, pauses off-screen and on
      a hidden tab, axe clean, no page errors. Found and fixed: a new game kept the last game's state (the
      frame is now keyed on the id); on a phone a tap in the game selected the section and left the preview
      (taps in `.pf-game` no longer select); hidden tiles had a faint edge (now `--fg-muted`).
- [x] Played by touch at 390 (real touch events): a held ◀ or ▶ moves the bucket, also with a small finger
      slide; a tap on Switch moves the runner. The pad buttons have `touch-action: none` so a scroll does not
      cancel a hold. With `Math.random` fixed in the page: the score rises in all three games, a round ends,
      the best score is kept in this browser (for `pairs` the lowest move count, saved only at the end of a
      round). Design, Motion: none (`data-motion="none"`) in the middle of a round stops the canvas and shows
      the motion-off text with no Play.
- [x] "Add a game" recipe in `AGENTS.md`, proven. A fresh agent in its own worktree (`proof-game`, branch
      `proof/game`, from `6c88514`) got only "Work in <folder>. Add a hero game called Drift." It added an
      original one-button dodge, raised the schema to v5, and its 8 checks passed (re-run by me: lint,
      typecheck, test, validate, check:demo-data, both builds 0; e2e 95 passed). It found two gaps, now steps
      in the recipe: add the id to the "Hero game" line, and a round must not end in its first 3 seconds (the
      e2e presses Pause after the keys). The example id is now `tile-flip` (it named a known game). Its work
      is not merged. Its first e2e run by me failed against its own leftover server on 4174; the re-run with
      free ports passed.
- [x] e2e "save to site writes a checked config and load reads it back" failed once in about 13 full runs
      (desktop): after the storage clear and reload the builder showed the demo and the start dialog, not the
      saved site. Alone it passed 10 of 10 on one worker; the next full run passed. Likely cause, not proven:
      in `apps/builder/lib/store.ts` the site load is dropped when the config changes before `/api/site`
      answers. Second possible cause: a read of the site file that hits a busy file (Windows) looked like "no
      saved site". Reads now retry like renames do (`busyRetry` in `apps/builder/lib/site-files.ts`, unit
      tested). Neither cause is proven. Not changed: the test stays as it is.
- [x] The game unit test was `games.test.tsx` and never ran (Vitest runs `*.test.ts` only). Now
      `games.test.ts`; it runs and passes.
- [x] First paint of a built page said "Motion is off" before the page knew the motion setting. Now it shows
      the help text, and a moving game shows Play only once motion is known to be allowed.
- [x] Spark catcher: the ◀ ▶ buttons worked by pointer only. Enter or Space on a focused button now moves one
      step (seen in a browser: 0.42, 0.52, 0.62). The e2e line checks focus and no error only; the move
      itself was proven by the browser probe.
- [x] Every hero variant (`centered`, `split`, `editorial`, `classic`) with a game, Forge, at 390 and 1440: no
      overflow, axe clean, no errors. Preview and built page of the same config: same height and sections.
- [x] Built site with Forge (cobalt), hero `split`, game `orbit` and pack pictures: 1440 and 390, light and
      dark, axe clean, no outside requests, buttons styled, Play by Enter works.
- Note: `pnpm check:demo-data` skips with "no .private-denylist.txt" in a fresh worktree; the denylist is
  the author's private file. My runs use a scratch copy of the check that reads it from the main checkout.

### Gate (green at `29fbf4a`)

- Three original games (`sparks`, `orbit`, `pairs`) as a hero option; the builder picks one or None. Schema
  v4 is additive with a migration line; `config.test.ts` loads every older version.
- Lazy (built site), tokens only, keyboard and touch, Pause, visible score, a group name and instructions,
  pause off-screen and on a hidden tab, a still poster with reduced motion and `data-motion="none"`, no
  sound, no network, only a best score in this browser.
- Checks on `0792217`: lint, typecheck, test, validate, check:demo-data, both builds 0; e2e three runs in a
  row 93 passed each (5 skipped); builder spec `--repeat-each=3` 246 passed, no flaky. After the
  `touch-action` rule and the recipe steps: all checks 0 again except one e2e failure logged above; the
  next full e2e run passed (93).
- Recipe proven by a fresh agent (see above).

## Phase 6: Pixel-art pack

- [x] Pixel pack in `packages/engine/src/pixel-pack.ts`, drawn in this repo as pixel rows: 13 portraits
      (with `pixel-dev`; 12 people and styles, a robot and a cat), 8 covers, 8 icons, 4 backgrounds. No real
      person, no brand, no known game sprite. Covers, icons and backgrounds use palette colours only, so they
      follow every theme, palette and mode; portraits keep fixed hair and skin colours.
- [x] Every picture picker lists them in groups (Portraits, Covers, Marks and icons, Backgrounds). The
      favicon and share-image pickers stay upload-only: they need a PNG or JPEG file, and a built-in is an
      inline SVG.
- [x] Sharp at any size: inline SVG with `shape-rendering="crispEdges"`. `image-rendering: pixelated` does
      nothing for inline SVG, so it is not added.
- [x] Seen in Classic, Terminal and Forge, light and dark, at 1440 and 390: all pictures draw, no overflow,
      axe clean, no page errors. Wide pictures fill a square gallery tile by a centre crop.
- Backgrounds are pictures to pick (gallery, project cover, custom). No config field takes a page
  background picture; adding one is a schema feature nobody asked for.

- [x] Classic hero: a built-in avatar picked in the builder did not show until a reload (`AvatarFx` drew the
      first picture once). A `key` on it in `hero/variants/d-classic.tsx` draws it again. e2e "a pixel pack
      portrait picked as the avatar shows in the preview at once" checks it.

### Gate (green at `ed62702`)

- Counts, row lengths, letters, palette-only colours outside portraits, `crispEdges` and the `docs/assets.md`
  entry are checked for every pack picture by `packages/engine/src/builtins.test.ts`.
- The site's client JS holds no pack picture (built-ins render on the server as inline SVG).
- Checks: lint, typecheck, test, validate, check:demo-data, both builds 0. e2e three runs in a row: 93
  passed each (5 skipped). Builder spec `--repeat-each=3`: 246 passed, no flaky.

## Phase 7: Author round (branch `claude/look-and-builder-113e02`)

The author compared Terminal and Forge with their own site and asked for them to match it, plus ten more pieces
(game name, pixel art in the hero, canvas colours, highlight what a design option changes, colour per part,
more than one theme, SVG export, CV upload, component chat, gaps). One piece at a time, each shown to the author.

- [x] Terminal looked like Classic. No frame lines, column borders, hatch or grid squares by default;
      `~ whoami` and a lower-case name with a block cursor; a dotted, tinted square photo; outline keys; tags in
      six scheme colours; titles as `$ cat x.log`; bare social icons. Only the default option of each part is
      re-skinned, so a part picked in Parts still shows (`terminal.css`). New schemes Gruvbox and Dracula, light and
      dark. Proof: `terminal.test.ts` (scoped rules, AA for text and the six tag inks on every surface).
- [ ] Terminal, later: a text-art photo built from the pixel portrait, projects as a folder list, the corner
      dock as a shell listing, a letter-rain intro.
- [x] Forge looked like Classic with big pixel type. No frame lines, column borders or grid squares by default;
      the name is a small pixel nameplate in capitals with the photo as a small rounded square beside it and the bio
      full width below; section titles in the sans with a short bar of heat above; dark plate buttons and quiet chips;
      the top bar mark in spaced capitals. Only each part's default option is re-skinned (`forge.css`). New metals
      Gold, Silver and Bronze, light and dark. Proof: `forge.test.ts` (scoped rules, AA on every surface); the e2e
      theme test now runs every Terminal and Forge palette in light and dark.
- [ ] Forge, later: the Plan, Design, Build, Ship row, an experience strip, picture cards for projects, the
      smelter dock, the status dot by the name.
- [x] Hero games in a pitch-like box, as on the author's own site: one wide field (height 29% of the width) with
      a scoreboard over its top middle and Play in the middle, a thin bar under it with the name of the game, the keys
      and Pause. Pairs is two rows of eight. Touch buttons sit in the field's bottom corners. The scoreboard shows the
      person's name (`profile.name`) and changes as they type; the back of each pairs tile shows its first letter.
      Proof: `games.test.ts` (the scoreboard carries the name); the e2e hero game tests. No schema change.
- [ ] Games outside the hero (for example a section kind of its own): only if the author wants it.
- [x] Football, from the author's own site (schema v5 adds `football` to `GAME_IDS`). The rules, the drawing
      and the 240 by 120 pitch are the author's; the stadium name, the ad boards and the opponent are demo words.
      The field grows to 2:1 while a match runs, the game draws its own scoreboard (the person's name, the clock,
      the computer), and phones get buttons for run, jump, chip and kick (under the pitch on a narrow screen).
      Proof: `football/rules.test.ts`; the e2e hero game test plays it by keyboard.
      The players use the author's own sprite sheet (inlined in `football/players.ts`); simple drawn players with
      hair show until it loads.
- [ ] Football, later: the demo match before Play, match settings and key remap.
- [ ] Own players: a prompt people can give an image model to draw their own sprite sheet in the same grid
      (224 by 672, 4 by 12 frames of 56 pixels), and a way to upload it.
- [x] Volleyball, from the author's own site (schema v6 adds `volleyball`): the author's rules, beach (day in
      light mode, dusk in dark mode) and players, inlined as lossless WebP. The opponent is "CPU". Its own
      scoreboard (the person's name, first to 7), a 2:1 field while a match runs, and phone buttons for run, jump,
      dive, set and hit. Proof: `volleyball/rules.test.ts`; the e2e hero game test plays it by keyboard.
- [x] Cricket from the author's site (schema v7 adds `cricket`): the author's rules, stadium (day in light mode,
      dusk in dark mode) and sprite sheet, as lossless WebP in `cricket/art.ts` (about 520 KB, loaded only with the game).
      Normal level, 2 overs. Keys as on the author's site; on a phone, buttons for aim left and right, Loft and Swing
      (no drag or swipe). Proof: `cricket/rules.test.ts`; the e2e hero game test plays it by keyboard.
- [ ] Cricket later: the demo innings before Play, match settings (level and overs), and the pop-out with Close.
- [x] Game sound (the author asked for it): short WebAudio sounds from the frame on Play, a point and the end, no
      files, no network. A Sound switch in the game bar, kept in this browser (`pf-game-sound`). The builder labels now read
      "Buttons: own colour" and "Buttons: colour". The cricket art is saved again, same pixels.
- [x] Removed Spark catcher and Two rings (the author's yes): schema v8 drops `sparks` and `orbit` from
      `GAME_IDS`; `migrate` gives a hero that picked one `pairs`. Proof: `config.test.ts` loads a v7 file with each.
- [x] Canvas colours (schema v9 adds the optional `look.colors.canvas`): the person picks the moving background's
      colour in Design, Parts ("Own moving background colour"). It is `--canvas-color` on `:root`; without it the accent.
      One hex for light and dark. The games keep their own art; Pixel pairs keeps the theme colours (contrast).
      Proof: `config.test.ts`, `page.test.ts` (`buildTokenCss`) and the e2e test reads red pixels from the canvas.
- [x] Highlight what a design option changes: after a click in Design, the preview outlines the changed parts for
      1.6 s and scrolls to one if none is in view. Parts: avatar, buttons, icons, cards, tags, section titles, grid
      squares, corners, spacing, width, fonts, separator, footer. The palette, mode, theme, ready-made looks, motion,
      cursor effect, page background, moving background and entrance change the whole page: no outline. On a phone the
      Edit pane covers the preview, so the outline is not seen there. Proof: `highlight.test.ts`; e2e test per theme.
- [x] Colour per part (schema v10 adds `look.colors.avatarRing`, `button`, `tag` and `title`): in Design, Parts,
      "Own … colour" under each of those parts. Every style option of the part keeps working: the part's own accent
      and text variables are set from the pick, moved toward black or white until text passes AA on every palette of
      the theme, and on the fills mixed from them. The ring colour shows with Glow, Solid and Dashed in every theme;
      Spin draws only in Classic's top bar, so elsewhere the control is hidden. Cards, links and icons have no colour
      of their own yet. Proof: `part-colors.test.ts`, `page.test.ts`
      and an e2e test per theme (axe colour contrast).
- [x] Pick a part in the preview: a click shows the section and the part under the pointer (button, tag, section
      title, card, avatar) in the top bar, with Edit (its content form) and Design (that part's options, focused).
      Design options are site-wide, so the button says `Design all buttons`. A right-click opens the same two actions
      as a menu (arrows, Enter, Esc). A visitor's Day/Night or palette pick in the preview now stays through other
      design edits. Proof: `highlight.test.ts`; e2e tests for the bar, the menu and the Day pick.
- [x] Deploy to GitHub Pages for people without a domain: `.github/workflows/pages.yml` builds and deploys on each
      push to `main`; `PAGES_BASE_PATH` puts the site under `/<repo>` (empty for a `<user>.github.io` repo or a custom
      domain). Guide: `docs/deploy-github-pages.md`. Proof: `apps/site/lib/base-path.test.ts`.
- [x] Export pieces as SVG: "Download SVG" under a picture field saves the picked built-in picture (pixel pack,
      marks, covers) as `<id>.svg`; with Forge, Design, Text, "Name plate" saves the name as `name-plate.svg`. A file
      has no CSS variables, so every colour is the hex of the palette and mode picked then ("Follow the device" asks
      the device). Pixel art keeps `shape-rendering="crispEdges"` and its merged runs; files are at least 512 px wide.
      The page's name plate is text in Geist Pixel Square, which a file cannot carry: the file draws the name in
      5 by 7 pixel capitals drawn in this repo, so its letters differ a little from the page's. A character with no
      letter (not A to Z, 0 to 9 or `. , - ' &`) draws as a box and the builder names it. Made in the browser, no
      request. No schema change. Proof: `export-svg.test.ts` (every built-in in every palette, light and dark),
      `forge.test.ts` (the letters) and the e2e test "Download SVG".
- [x] CV upload with AI provider: in the builder, "AI helper", "Fill from my CV". The person pastes the text or
      picks a .txt or .md file (no PDF or Word: that needs a new dependency) and brings their own Anthropic or OpenAI
      API key. The key stays in this browser (`pf-builder-ai`), never in the config or `apps/site`. The reply fills the
      profile, experience, education, skills and projects, is checked by the same zod schemas as the build, is shown
      as a list of changes, and Apply is one Undo step. Nothing is sent before a button press. No subscription
      sign-in: Anthropic's terms do not allow it in other apps. Proof: `apps/builder/lib/ai.test.ts` (provider fetch
      mocked). No real provider call was made.
- [x] Component chat (core): "Ask AI" in a section's form sends that one section and an instruction, and shows
      the changes before Apply. "Ask AI" is also in the top bar after a click in the preview, and in its right-click
      menu. Proof: `ai.test.ts` and the e2e test "Ask AI on a section" (route mocked). The open AI forms were not run
      through axe yet.
- [ ] AI helper, later: a chat with more than one turn. (PDF and Word CVs and changes to the look: done in the all-in-one run.) Partly done: one follow-up (Revise with a note, "Do that instead"); no thread.
- [x] More than one theme on one site (schema v11 adds the optional `look.visitorThemes`, up to 3 built themes):
      a visitor theme switch. In Design, under Theme, "Visitors can also switch to" ticks the other themes. The page
      opens with `look.theme`; a button in each theme's top bar, next to the light and dark switch, goes to the next
      theme and names it. The other theme shows with its own defaults, first palette and first font pair, its own
      shell and its own palette switch; the sections stay. The pick is saved in that browser (`pf-theme`) and the
      pre-paint script puts its colours, type and shape on before the first paint; the shell (top bar, footer,
      dock) swaps when the page's script starts, and the sections are drawn again with it (their entrance replays).
      In the builder preview a visitor's theme pick stays through other edits. Own colours stay on the page's own theme; part colours work in every theme.
      A page without the list is unchanged. Proof: `page.test.ts`, `tokens.test.ts`, `theme-switch.test.ts`,
      `presets.test.ts`, `config.test.ts` and the e2e test "a visitor can switch to another theme".
- [ ] Visitor theme switch, later: separators and joined sections are drawn for the page's own theme only (every
      built theme shares them); a switch draws the page again, so a running hero game stops; Classic's corner dock
      still lists only Classic.

## Gaps found in a read-through (not started; the author picks which to fix)

Size: S small, M medium, L large.

- [x] Contact form only opens the visitor's mail app (`mailto:`); no way to send without one. (M) Done: `form.action` posts to a form service.
- [x] No `sitemap.xml` or `robots.txt` in the built site. (S)
- [x] Canonical link and share tags need `site.url`; nothing warns when it is empty. (S)
- [x] No custom 404 page. (S) Done: `apps/site/app/global-not-found.tsx`.
- [x] No CV download and no print stylesheet. (M) Done: `site.cv`, `packages/engine/src/print.css`.
- [x] The first-run wizard asks only for name and headline. (M)
- [x] The writing section has links only; no posts on the site itself. (L) Done: the `blog` section kind has post pages (extras still open, see "Round 7 decisions").
- [x] `paper` and `studio` theme ids are accepted but show Classic with no warning. (S) Done: both are built themes.
- [x] "Not saved: fix the problems" does not point to the field with the problem. (S) Done: each problem opens its field (`problems.tsx`).
- [x] No cropping for uploaded pictures. (M) Done: `crop-dialog.tsx`.
- [x] A picture that is too big is refused, not made smaller. (S) Done: photos are made smaller; only files over 5 MB are refused.
- [x] Editing in the builder on a phone is not checked end to end. (M) Done: the builder-phone e2e project runs every builder spec.
- [x] The site's own words (buttons, labels) are English only. (M) Done: eight page languages.
- [x] No warning when the builder tab closes with edits not saved to the site. (S) Done: `beforeunload` in `builder.tsx`.
- [x] No way to get a picture of a project's live site without taking it by hand. (M) Done: "Get screenshot" on a project's cover (`lib/screenshot.ts`, `app/api/screenshot/route.ts`); proof: `screenshot.test.ts`, `screenshot-route.test.ts`.
