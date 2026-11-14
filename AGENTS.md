# Instructions for AI coding agents

This file is for Claude Code, Codex and other coding agents. `CLAUDE.md` points here.

There are two kinds of work in this repo. First decide which one the person wants.

## A. Build the person's own portfolio (most people)

The whole site comes from one file: `apps/site/portfolio.config.json`. Its schema is in `packages/schema/src/config.ts`. A generated JSON Schema of the same file, with every section kind, is in `packages/schema/portfolio.config.schema.json`. Read it to see every field and its allowed values. `pnpm validate` is the judge: it also checks things JSON Schema cannot (real dates, picture references, variants, palettes).

1. Ask the person for their details: name, headline, short bio, links, work history, projects. Ask which look they like.
2. Edit only `apps/site/portfolio.config.json`. For pictures, use a built-in one such as `builtin:pixel-dev`. For the person's own photo, tell them to run `pnpm dev:builder`, click "Load from site", use "Upload a picture", then "Save to site". That writes `apps/site/public/uploads` and the `assets` entry for you; do not write image entries by hand.
3. After each edit, run `pnpm validate`. It lists every problem with its path and the allowed values, for example `look.radius: Invalid option: expected one of "sharp"|"soft"|"round"|"pill"`. Fix them all. Then run `pnpm format:config` to write the file in its standard layout.
4. Run `pnpm dev` and open the URL it prints (normally `http://localhost:3100`). Show the person the result.
5. When they are happy, run `pnpm build:site`. The static site is in `apps/site/out`. The build also writes `robots.txt`, `site.webmanifest`, `sitemap.xml` (only when `site.url` is set) and `apple-touch-icon.png` (a copy of a PNG favicon, not resized). To host it free on GitHub Pages, follow `docs/deploy-github-pages.md`.

Rules for the config:

- Links must start with `https://`, `mailto:` or `tel:`, or be an in-page anchor like `#projects`.
- Every uploaded image needs alt text, or `"decorative": true`.
- Section `content` must match that section kind's schema in `packages/sections/src/<kind>/schema.ts`. The variant must be one listed in that kind's `index.ts`.
- Do not add HTML to text fields. Bio paragraphs allow `**bold**`, `*italic*` and `[link](https://...)`.
- Do not add a `$schema` key: the config allows no unknown keys.
- Never invent facts about the person. Ask.
- Do not send the person's data to any service unless they ask you to.

### What the config can do

- `look.theme`: `classic`, `terminal` (mono type, a prompt for a nav; palettes `phosphor`, `amber`, `ice`, `gruvbox`, `dracula`) or `forge` (shown as "Midnight" in the builder; dark room lit from the top, a pixel nameplate, sparks; palettes `ember`, `cobalt`, `verdigris`, `gold`, `silver`, `bronze`). `paper` and `studio` are built too (palette `default`, fonts `default`) but their own design is not done yet, so they still look like Classic. Each theme has its own palettes and fonts: switch both with the theme, or `pnpm validate` lists the allowed ones. `look.mode`: `light`, `dark` or `system`. `look.radius` (corners): `sharp`, `soft`, `round`, `pill`. `look.density` (spacing): `compact`, `comfortable`, `airy`. `look.width`: `narrow`, `standard`, `wide`. `look.motion`: `none`, `subtle`, `lively`. Visitors who ask for reduced motion get none.
- `look.palette`: a palette id of the theme (see `packages/themes/src/classic/palettes.ts` `packages/themes/src/terminal/palettes.ts` and `packages/themes/src/forge/palettes.ts`), or own colours: `{ "kind": "custom", "base": "#2d6a4f", "accent": "#e76f51" }`. The theme keeps text readable (WCAG AA) whatever the two colours are. With own colours, the visitor's palette switch is hidden.
- `look.style` (optional) swaps parts of the look. Each list starts with the default:
  - `avatar`: circle, rounded, square, hexagon, blob
  - `avatarRing`: spin, glow, solid, dashed, none
  - `button`: classic, solid, outline, soft, brutal
  - `buttonHover`: sheen, lift, glow, grow, none
  - `iconHover`: none, bounce, spin, wiggle, pop
  - `card`: lines, bordered, shadow, glass, plain
  - `tag`: mono, pill, outline, solid, plain
  - `title`: classic, plain, underline, bar, highlight
  - `entrance`: fade, slide, zoom, blur, none
  - `nodes` (grid corners): square, dot, ring, plus, none
  - `background`: wash, flat, gradient, aurora, horizon
  - `canvas` (moving background): none, particles, stars, waves, rain
  - `modeSwitch` (light and dark switch; unset is each theme's own, the lens in Classic and at once in Terminal and Forge, "Theme default" in the builder): lens, circle, square, triangle, diamond, wipe
- `look.colors` (optional): `canvas` is the moving background's colour, a hex like `#2d6a4f`, the same in light and dark. Without it the moving background uses the accent. `avatarRing`, `button`, `tag` and `title` give that one part its own colour; the theme moves it darker or lighter where needed so text stays readable (WCAG AA).
- `look.visitorThemes` (optional): up to 3 other built themes a visitor may switch to with a button in the top bar, for example `["terminal", "forge"]`. The page opens with `look.theme`; do not list it again. Each other theme shows with its own defaults, first palette and first font pair. Own colours (`look.palette` kind `custom`) stay on `look.theme`; `look.colors` apply in every theme. The visitor's pick is kept in that browser only.
- `look.themeOptions` (optional): each theme's own choices, under its id; a theme reads only its own key, so a visitor's switch keeps them all. Each list starts with the default. `terminal`: `prompt` (the nav prompt, like `guest@portfolio`: lowercase letters, numbers, `.`, `_` or `-` on each side of `@`), `cursor` (`block`, `bar`, `underline`). `forge`: `spotlight` (`soft`, `strong`, `off`), `sparks` (`some`, `many`, `none`), `nameplate` (`pixel`, `outline`, `embossed`, `plain`). `paper`: `columns` (`two`, `one`, `three`), `dropCap` (true or false, default true), `rule` (`hair`, `medium`, `heavy`). `studio`: `tiles` (`four`, `three`, `five`, `six`), `marquee` (true or false, default true). In the builder: Design, the group under the theme's name.
- `translations` (optional): up to 7 more languages of the site, each its own page at `/<language>/` (for example `/ar/`, `/zh-Hant/`) with its own `<html lang dir>`, and a language menu in the top bar for visitors. Each entry is `{ "language": "ar", "texts": { "<a text of the page as written>": "<its translation>" } }`. `language` is a tag like `site.language` and not `site.language` itself. A text with no entry shows in the main language, so editing the main text shows that one text in the main language until it is translated again. Links, ids, pictures and choices are never translated. Each language's page is checked by the same rules as the main one (`pnpm validate`). In the builder: Translate, "Add as a language", or Site, Languages to add, preview, edit by hand or remove one.
- `decor`: frame, grid, rulers, texture and pointer effects. `chrome`: nav, footer, dock and the separator between sections. See the JSON Schema for their values.
- Section kinds: `hero`, `about`, `socials`, `experience`, `projects`, `skills`, `education`, `activity`, `testimonials`, `clients`, `open-source`, `showcase`, `writing`, `services`, `stats`, `certificates`, `contact`, `custom`, `gallery`.
- Galleries: the `gallery` kind has `layout` `grid`, `masonry` or `carousel` and up to 24 pictures, each with an optional caption (200 characters). A project can have its own `gallery` of up to 6 pictures. Pictures open in a lightbox.
- Hero game: the `hero` section's optional `game`: `pairs` (a memory grid), `football` (pixel football, one on one against the computer), `volleyball` (beach volleyball against the computer) or `cricket` (pixel cricket: chase a target against the computer bowler). Leave it out for no game. The optional `games` (up to 4 ids) shows the games as tabs above the field; `game` opens first if it is in the list. The game sits first in the hero, over the full width. It loads only when a visitor presses Play, has short sounds with a Sound switch, keeps a best score in that browser only, and a game that moves does not run with reduced motion.
- Languages: `site.language` (a BCP 47 tag such as `en`, `ur` or `pt-BR`) sets `lang` on the page, and `dir="rtl"` for a right-to-left language such as Arabic, Urdu, Persian or Hebrew. The page's own words (nav, skip link, section names without a title, game bar) come in English, Urdu, Arabic, Spanish, French, German, Simplified Chinese (`zh-Hans`) and Traditional Chinese (`zh-Hant`); a Chinese tag goes by its script, then its region (`zh-CN` and `zh-SG` get Simplified, `zh-TW`, `zh-HK` and `zh-MO` Traditional), and another tag gets English. One language per site. The builder's own language is picked in its top bar and kept in that browser only (`pf-builder-lang`); it does not change the site. With an AI connected, "Translate" (in the builder's rail) translates every text of the page into one language, shows the change before Accept, sets `site.language` on Accept, and Accept is one Undo step. Companies, schools, issuers, quotes, links, dates and numbers stay as they are, and the person's name too unless they ask for it to be translated. The translations of the builder and page words are machine written.
- Edit with AI on one item: a click on a list item in the preview (a job, a project, a testimonial) opens Edit with AI on that item only. Untick a field to leave it as it is; Revise asks again with a note.
- Uploads (through the builder only): PNG, JPG, WebP or GIF, under 5 MB. Photos are re-encoded to WebP, at most 2000 px a side, and camera data is removed. An animated GIF is stored byte for byte so it keeps moving: max 5 MB and 4000 px a side.
- Company logos (builder only): "Get logo" on the logo field of an experience, education, certificate or project item. The person types the company's domain; the builder fetches only that site's own icon, over https, from public addresses only, within 10 s and 5 MB, and shows it. It is saved as an upload only after the person writes alt text or marks it decorative.
- Search and share kit (builder only, the Site step): favicon and share image templates from the person's initials, name and headline in the theme colours, link card previews, and warnings when the title, description or `site.url` is missing or too long. "Make with AI" (only when an AI is connected) sends the name, headline and colours; the SVG reply is cleaned, drawn as a picture and saved on Accept.
- Score (builder only, the Score step): a number from 0 to 100 with Content, SEO, Accessibility and Design, from local checks. Each suggestion opens its field; a suggestion a skill can do has a Fix button that shows the change before Accept. "Review with AI" sends the config without pictures and adds the AI's own scores and suggestions; the screen shows the local part, the AI part and the final number, and keeps the AI part until the page changes or reloads. Without AI, the number is the local score only. Alt text is typed by the person: no provider here reads pictures. An AI fix that adds a link, email or number that was not in the page is refused.
- Pictures as files (through the builder only): "Download SVG" under a picture field saves the picked built-in picture as `<id>.svg`; with the Midnight theme (id `forge`), Design, Text, "Name plate" saves the name as `name-plate.svg`. The file has the colours of the palette and mode picked then, as hex, and is made in the browser.
- Export (builder only, the Export button in the top bar): saves the draft to the site, builds it for the path of `site.url` (as `PAGES_BASE_PATH`), and writes a ready repo to the export folder from Settings (`PF_EXPORT_DIR` wins; default `export/` in the repo root): the built site with every SEO file, `DEPLOY.md` (GitHub Pages first), `README.md`, `.gitignore`, `.gitattributes`, `.nojekyll`, `.github/workflows/pages.yml` (no build step; it uploads only the site files) and the `.portfolioforge-export` marker. "Download zip" gives the same files. The folder must be empty or hold an earlier export; repos, code projects, system, network and home folders are refused. A file the person changed is kept, not replaced, and `.git` is never touched. The export is refused while `PF_SITE_DIR` is set or an `apps/site/.env*` file exists.
- GitHub profile README (builder only, Export, "GitHub README"): writes `README.md` and SVG cards (name and headline, skills, numbers, projects) in the theme's colours to `github-profile/` in the export folder. A card is left out when its section is off or empty. The cards have no scripts and no outside links.
- AI helper (builder only, optional): "Edit with AI" is on every part: a section (its text, layout and title), Profile, Site, Design (look, decor and chrome, with the picked part as a hint), and "Change the sections with AI" (add, remove, hide or reorder sections; an added section starts with that kind's sample content, as "Add a section" does). A pick in the preview outside any section opens Edit with AI on the design. "Fill from my CV" takes a PDF, Word (.docx), .txt or .md file (10 MB at most, a PDF at most 200 pages) or pasted text, read on this computer (.txt and .md in the browser, PDF and Word by the builder's own `/api/cv` route). The text shows in a box to check and cut, and goes to the provider only on "Read my CV". It fills profile, about, experience, education, skills and projects; certificates go into the education section's `certifications` list. Without About lines in the reply, an About line that linked to an old job links to the CV's job at the same place, and its words change only where they were that old job's title or company. Score lists sample text still on the page: a demo company name or an exact demo sentence. Links come from the CV text, not the AI: a link of a kind the CV has replaces the old link of that kind (when the CV has two or more different links of one kind, the old link stays, and the first is added only when there is none of that kind), and the email link and any button to the old email follow the CV email. A new headline drops the rotating headlines, and a new name and headline set the site title. The person can take or leave each part before Accept. The welcome wizard shows this on step 1 when an AI is connected; step 2 is the theme cards. The person picks how to connect, under "Connect an AI": their own installed `claude` (Claude Code) or `codex` program (marked Experimental) with its own login (Connect reads only the exit code of the program's own sign-in check, so it cannot tell a subscription from an API key set up inside the program), or an API key for Anthropic, OpenAI, Gemini or an OpenAI-compatible host (presets: OpenRouter, Groq, Mistral, Ollama, LM Studio). The model list is fetched live, only on a button press. A program runs with no shell, the prompt on stdin, a new empty temp folder as its working folder, its tools and add-ons turned off as far as the program allows (see `SECURITY.md`), a time limit and a kill on Cancel; the builder never reads its login token. The browser sends a key once, to save it in `.portfolioforge.local.json` in the repo root (gitignored, on this computer only). After that only the builder's server reads it; no route returns it (the screen shows the last 4 characters). It is never in the config, `apps/site`, the browser's storage or git. On a button press, only what the line under the button names goes to the chosen provider, and nowhere else. Every reply is checked by the same schemas as `pnpm validate`, and the change is shown before Accept; Accept is one Undo step. Do not ask the person for their key, and do not read, print or write `.portfolioforge.local.json`.

## B. Work on PortfolioForge itself (contributors)

Read `CONTRIBUTING.md` and `docs/tokens.md` first. A fresh checkout needs `pnpm install` before anything else.

- Demo data only. The demo person is `Hassaan` (first name only) with `example.com` addresses and invented companies. Never add a real person, company, handle or photo.
- Section variants use CSS tokens only (no raw colours, no `px` font sizes). The tests check this.
- Add only the files the change needs, plus its registry line. Do not edit unrelated files.
- Schema changes must be additive: new optional fields, new choices, new section kinds. Each one raises `SCHEMA_VERSION` in `packages/schema/src/config.ts` by one and adds a line to `migrate` in `packages/schema/src/parse.ts` saying what the version adds. `migrate` raises any older version to the current one, and `config.test.ts` checks that every older version still loads. Also raise `"schemaVersion"` in `apps/site/portfolio.config.json`, then run `pnpm gen:schema`. Never rename or remove a field without asking the maintainers.

Before you say a change is done, run all of these. All must pass:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm validate
pnpm check:demo-data
pnpm build:site
pnpm build:builder
pnpm test:e2e
```

`pnpm test:e2e` uses ports 4173 and 4174 and runs for a few minutes.

### Recipes

**Add a section kind** (`<kind>` is its name in lowercase letters and dashes, for example `case-studies`):

1. Run `pnpm new:section <kind>`. It writes `packages/sections/src/<kind>/` (`schema.ts`, `index.ts`, `variants/classic.tsx`), adds the import and the line in `packages/sections/src/index.ts`, adds the kind to `SECTION_KINDS` and raises the schema version (all the steps in the schema rule above), then runs `pnpm gen:schema`.
2. Change `schema.ts` to the fields the section needs, with real limits (`.max()`). Defaults use demo data only.
3. Change `variants/classic.tsx` to draw them. Mark each top-level list item with `data-pf-item="<index>"`: its index in the content's list, not its place on the page (a click on it picks that item for Edit with AI). Give the kind an `aiGuide` in `index.ts`: one or two sentences on what the section is for and what a good result looks like. Use `Panel` and `PanelHeading` from `@portfolioforge/themes/classic`, Tailwind token classes (`text-muted-foreground`, `border-line`) and no raw colours.
4. If a field name reads badly in the builder form, add a label in `apps/builder/lib/labels.ts`. A field with a pattern needs a hint there.
5. Add the kind to the "Section kinds" list in this file (`tests/unit/docs.test.ts` checks it).
6. Run `pnpm gen:schema` again, then the checks above.
7. Look at it: run `pnpm dev:builder`, add the section with "Add a section", and check it in light and dark mode, on desktop and phone width. Do not click "Save to site" unless the person asks: it writes `apps/site`.

Proof: `packages/sections/src/sections.test.ts` checks the defaults against the schema, renders every variant and checks the token rule. `apps/builder/lib/labels.test.ts` checks the form labels. `tests/unit/config-json-schema.test.ts` checks that the JSON Schema is current. `packages/schema/src/config.test.ts` checks that older files load.

**Add a variant** to a section kind (for example `compact` for `services`):

1. Add `packages/sections/src/<kind>/variants/<name>.tsx`. Copy the shape of that kind's `variants/classic.tsx`: a default export that takes `VariantProps<...Content>`.
2. Add one line to `variants` in `packages/sections/src/<kind>/index.ts`, for example `compact: { label: 'Compact', Component: Compact }`.
3. Run `pnpm gen:schema`. No schema version change: a variant is not part of the schema.
4. Look at it in the builder (`pnpm dev:builder`): pick the variant in the section's "Layout" list, light and dark, desktop and phone.

Proof: `packages/sections/src/sections.test.ts` renders every variant and checks the token rule.

**Add a style part option** (for example `card: 'outline'`):

1. Add the option to the end of its list in `STYLE_OPTIONS` in `packages/schema/src/config.ts`. Never move the first option: it is the default. This is a schema change, so follow the schema rule above.
2. Add its rule to `packages/themes/src/classic/classic.css`, keyed on the `<html>` attribute, for example `html[data-card='outline'] [data-classic] [data-slot='panel'] { ... }`. Use tokens only.
3. The builder shows the new option by itself (`apps/builder/components/design-form.tsx` reads `STYLE_OPTIONS`). A new part also needs a name in `PART_LABELS` there, and the page parts it changes in `PART_TARGETS` in `apps/builder/lib/highlight.ts` (the preview outlines them after a change).

Proof: `packages/themes/src/classic/style-parts.test.ts` fails for any option without a rule. Look at it in light and dark mode.

**Add a theme** (`<id>` must already be in `THEME_IDS` in `packages/schema/src/config.ts`; every id there is built now, so a new theme needs a new id, which is a schema change). `packages/themes/src/terminal/` is a full example:

1. Run `pnpm new:theme <id>`. It writes `packages/themes/src/<id>/theme.ts`, starting from Classic's colours, shell and divider so the page draws at once, and adds the theme to `themes` in `packages/themes/src/index.ts`. The builder's "Theme" cards list it by itself.
2. Give it its own palettes. The section kit reads Classic's palette variables, so write them in the shape of `packages/themes/src/classic/palettes.ts`, turn them into contract tokens with `contractTokens` and into CSS with `paletteCss` (see `terminal/theme.ts`). Each palette sets light and dark.
3. Add what the theme needs, as described in `packages/themes/src/types.ts`: font pairs, `defaults`, `css`, its own `Shell` (nav, footer, dock) and `customPalette` for own colours. Draw all the shell's own words from `ShellProps.strings` (they follow `site.language`), never fixed English. Use `modeSwitch()` from `packages/themes/src/classic/lens-switch.ts` for the light and dark button, so `look.style.modeSwitch` works. Keep `data-classic` on the shell's root: the section kit and every `look.style` part key on it. Put `ThemeSwitch` (`packages/themes/src/classic/theme-switch.tsx`) in the shell's top bar, next to its light and dark switch: a visitor who switches to the theme (`look.visitorThemes`) needs it to go back. Put `LanguageSwitch` (`packages/themes/src/classic/language-switch.tsx`) beside it: it shows only when the site has `translations`. Put the theme's rules in `packages/themes/src/<id>/<id>.css`, each scoped to `html[data-theme='<id>']`, export it in `packages/themes/package.json` and import it in `apps/site/lib/root.tsx` and `apps/builder/app/(preview)/preview/layout.tsx`.
4. Give it its own section layouts. Each is `packages/sections/src/themed/<id>/<kind>.tsx`, a default export that takes the kind's `VariantProps`, listed in `packages/sections/src/themed/<id>/index.ts` as `<kind>: { <variant>: { label, Component } }` (a new id also needs its map in `packages/sections/src/themed/index.ts`). The variant id must be one of the kind's own variants (`classic` for most kinds; hero has `centered`, `split`, `editorial` and `classic`): a section draws the theme's layout for its `variant`, else the theme's first layout for the kind, else the kind's own variant (`resolveLayout` in `packages/engine/src/section.ts`; the builder's Layout list shows `layoutsFor`). A layout keeps the hooks in "Hooks a layout must keep" in `docs/tokens.md`; `packages/sections/src/themed/themed.test.ts` checks every mapped layout with `expectEditHooks` (`packages/sections/src/themed/testing.ts`). List the `look.style` parts the theme draws in its `parts` (all when left out): the Design step shows only those. Its own choices are its key of `ThemeOptions` in `packages/schema/src/config.ts` (a schema change, with its default in `THEME_OPTION_DEFAULTS`); read them with `themeOptionValues(tokens.themeOptions, '<id>')` in a layout, `themeOptionValues(props.themeOptions, '<id>')` in the shell, and `html[data-opt-<key>='<value>']` in CSS (the key in kebab case, like `data-opt-drop-cap`). Its fonts go in `packages/themes/src/<id>/fonts.ts`.
5. Add a test like `packages/themes/src/terminal/terminal.test.ts` (scoped rules, part rules reach the page, palette contrast) and an e2e test like "theme Terminal keeps the content and passes axe" in `tests/e2e/builder.spec.ts`.
6. Pick it in the builder (`pnpm dev:builder`, Design, Theme) and look at it in light and dark mode, on desktop and phone.

Proof: `packages/themes/src/themes.test.ts` checks that every palette defines every token and passes the contrast rules in `docs/tokens.md`; the theme's own test and e2e test check the rest.

**Add a built-in picture** (for example a cover):

1. A pixel picture: add its rows to `PIXEL_PORTRAITS`, `PIXEL_COVERS`, `PIXEL_ICONS` or `PIXEL_BACKGROUNDS` in `packages/engine/src/pixel-pack.ts`. One string per row, all rows the same length; each letter is a colour in `PIXEL_FILL` in `builtins.tsx`. Only portraits may use the fixed hair and skin letters; all others use palette letters. A shape drawing: add it to `MARKS` or `COVERS` in `builtins.tsx` with `drawing()` or `cover()`, palette colours only (`fill('accent')`). Never rename a shipped id: configs point at it.
2. Use it in a config as `{ "asset": "builtin:<id>" }`. The builder picture picker lists it by itself, in its group.
3. Add its id to its row in `docs/assets.md` (a pixel pack picture) or a new row with its licence.

Proof: `packages/engine/src/builtins.test.ts` renders every built-in picture and checks its label and colours, and for the pixel pack the counts, the row lengths, the letters and the `docs/assets.md` entry.

**Add a game** (`<id>` in lowercase letters, for example `tile-flip`; the game must be original: no name, art, levels or sounds of a known game):

1. Add the id to the end of `GAME_IDS` in `packages/schema/src/config.ts`. A new id is a schema change: follow the schema rule above (raise `SCHEMA_VERSION`, add a `migrate` line, raise `"schemaVersion"` in `apps/site/portfolio.config.json`, run `pnpm gen:schema`).
2. Add `packages/sections/src/hero/games/<id>.tsx`: a default export that takes `GameProps` from `games/registry.ts`. Copy `pairs.tsx` for a turn-based game or `football/game.tsx` for one that moves (a fixed-step loop in its own effect that runs only while `running` is true, and a still frame when it is not). Stop and ignore input when `running` is false. Fill the field the frame gives you (a wide strip, its height 29% of its width, with the scoreboard over its top middle); put touch buttons in a `.pf-game-pad`, which sits in the field's bottom corners and shows on a touch screen only. Draw the scoreboard with `Board` from `games/board.tsx`; it shows the person's name, and a game may use `name` too. Listen to keys with `useGameKeys(ref, onKey, letGo)` from `games/keys.ts`, not on the canvas. Call `onScore` on each change and `onOver(result)` at the end, with one short line such as 'Hassaan wins 3–1'. Play by keyboard anywhere in the game and by tap or button (no drag needed). Colours come from the tokens only; no sound files, no network. The frame plays short sounds (`games/sound.ts`) on Play, a point and the end, and has a Sound switch.
3. Add its text to `GAME_EN.games` in `packages/themes/src/shell-strings.ts`: `label`, `tab` (short tab name), `help` (keys and touch, for screen readers), `keys` (a word for each group of key caps in the bar, e.g. `['Move']`), `touch` (one short touch hint), `venue` (bar left, e.g. 'Pixel Arena / 1v1'), `rules` (bar right; `{marks}` filled from `marks`). Add the same keys, translated, to `game.games` in each `packages/engine/src/strings/<lang>.ts`. Then add its entry to `GAMES` in `packages/sections/src/hero/games/registry.ts`, data only: `keys` (key caps, one list per word in the text's `keys`, e.g. `[['A', 'D']]`), `board` (the scoreboard before Play, from the text), `marks`, `realtime` (true if it moves by itself: then it does not run with reduced motion), `score`, and `load: () => import('./<id>')`. The frame (`games/frame.tsx`) adds Play, Pause, the score, the best score, the off-screen pause and the motion rule. The hero editor lists the game by itself.
4. Add a line to `GAME_PLAY` in `tests/e2e/builder.spec.ts`: its id, label and the keys that play it (empty for a game played by buttons; then copy how the test plays `pairs`). The test presses Pause after the keys, so a round must not end in its first 3 seconds.
5. Add the id and a few words on it to the "Hero game" line under "What the config can do" in this file.
6. Look at it: `pnpm dev:builder`, open the hero section, pick the game under "Game", press Play. Check keyboard, a phone width, light and dark, and the browser's reduced-motion setting.

Proof: `packages/sections/src/hero/games/games.test.ts` fails for an id with no entry or no module and checks the still frame; `packages/schema/src/config.test.ts` checks that older files load; the e2e test "hero game" in `tests/e2e/builder.spec.ts` plays each game.
