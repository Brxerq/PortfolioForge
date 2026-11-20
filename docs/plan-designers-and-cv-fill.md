# Plan: pages for designers, section pages and CV fill fixes

State: steps 1 to 4 done (2026-11-21). Steps 5 to 8 not built yet. Step 2 is schema v23, step 3 v24, step 4 v25; each later step raises it by one.

All config changes go in one schema version: `SCHEMA_VERSION` 22 to 23 in `packages/schema/src/config.ts`, one
`migrate` line in `packages/schema/src/parse.ts`, `"schemaVersion"` in `apps/site/portfolio.config.json`, then
`pnpm gen:schema`. Every new field is optional. No field is renamed or removed, so every older file still loads.

Order: 1, 2, 3, 4, 5, 6, 7, 8. Small and safe steps first; video last.

## Part A: the demo shows what the site can do

### 1. Show the existing features in the demo (done)

Config only (`apps/site/portfolio.config.json`), demo data only (Hassaan, `example.com`).

- A "Book a call" hero button with an `https://example.com/...` link.
- Sample `blog`, `certificates` and `stats` sections.
- A sample CV PDF at `site.cv.path` (`uploads/<name>.pdf`), with no private details.
- `chrome.nav`: keep `top`. The person already picks `top`, `pill`, `rail` or `floating` in the builder (Design, Nav,
  footer and dock); rail shows only at 80rem and up. No change needed.
- The clock already shows when `timeZone` is set; check that the demo sets a real zone, not only `Etc/UTC`.

Done when: `pnpm validate` and `pnpm check:demo-data` pass and each part shows on `pnpm dev`.

## Part B: for designers

### 2. Bigger picture limits (done)

- `gallery` items: `.max(24)` to `.max(100)` in `packages/sections/src/gallery/schema.ts`.
- Project `gallery`: `.max(6)` to `.max(24)` in `packages/sections/src/projects/schema.ts`.
- `highlights` stays at 24 (it is a moving strip).
- Update the numbers in `AGENTS.md`.

Done when: a gallery with 100 pictures validates and draws; the builder form for 100 items stays usable (not
checked yet).

### 3. Filter grid (done)

- New optional `category` (plain text, max 40) on each `gallery` item and each project.
- Filter buttons above the grid show only when 2 or more categories exist. "All" is first.
- Without JavaScript every item shows. Buttons are real buttons with `aria-pressed`.
- Builder: a text field with the categories already used as suggestions.
- `category` is translated like other text (`translations`).

Done when: the section unit tests render the buttons, and the e2e test clicks one and sees only its items.

### 4. Section pages with "View all" (done)

- New optional `page: true` on a section. The home page shows the first few items and a "View all" link. The full
  section opens at `/<section-id>/` and `/<lang>/<section-id>/`.
- The blog always gets its list page at `/blog/` and `/<lang>/blog/`: every post but drafts, newest first. No tick
  box. The home page shows the newest 3 posts and "View all". Each post keeps its page at `/blog/<slug>/`.
- Routes come from `routes(config)` in `apps/site/lib/routes.ts`, the same list the blog posts use. Each page goes in
  `sitemap.xml` and gets its own title and description (`apps/site/lib/metadata.ts`).
- New rule in `pnpm validate`: a section with its own page must not have the id `blog` or an id of 2 or 3 letters
  (those paths are language pages, like `/ar/`).
- Builder: an "Own page" tick box in the section's editor.

Built: the builder preview shows every item (so each can be picked to edit), and print shows what the home page shows.

Done when: `apps/site/lib/routes.test.ts` lists the new paths, `pnpm build:site` writes them, and the links work
under a `PAGES_BASE_PATH`.

### 5. Upload many pictures at once

- Builder only. `multiple` on the gallery's file input (`apps/builder/components/picture-field.tsx`) and a drop zone.
- Each file goes through the same checks as today (`apps/builder/app/api/assets/`, 5 MB, re-saved as WebP, camera
  data removed). One bad file shows its error; the others still upload.
- No crop step for a batch. Each picture still needs alt text or `decorative`; the builder lists the ones without.
- One batch is one Undo step.

Done when: an e2e test drops 3 files and sees 3 items, and a test with one too-big file sees 2 items and one error.

### 6. Short MP4 videos

- A gallery item or project picture can be an MP4 video, uploaded through the builder only.
- No size limit: the person decides. Stored byte for byte in `apps/site/public/uploads`. The builder shows a
  warning, not a block, for a file over 50 MB (GitHub warns at 50 MB) and over 100 MB (GitHub refuses the push, and
  GitHub Pages sites can be 1 GB at most). The upload route streams the file to disk instead of reading it into
  memory.
- On the page: muted, loops, `playsinline`, a poster picture, no autoplay with reduced motion or `look.motion`
  `none`, and paused when off screen. Needs alt text like a picture.
- The export (`packages/export`) copies the video files.
- Risk: videos make the git repo heavy.

Done when: a video uploads, draws, stops with reduced motion, and is in the export.

## Part C: CV fill fixes

### 7. The email shows three times

Now: the email shows in the hero, the about section ("Overview") and the contact section. This comes from the page
layout, not from the CV fill.

Plan: show the email once by default, in the contact section. The hero and about show it only when the person turns
it on. Check every theme's hero, about and contact layouts (`packages/sections/src/themed/<id>/`). If this needs a new
config field, it is optional and goes in the same schema version.

Done when: the demo page shows the email once, and the e2e axe tests still pass.

### 8. Stats labels get "(%)" and client websites become job bullets

Stats: `apps/builder/lib/ai/cv.ts` drops `suffix` from the stats items (`cvItems('stats', ['suffix'])`), so the AI
writes the unit into the label, like "Error cut (%)". Fix: ask for `suffix` as a required text field (empty when there
is none) so the provider limit of 16 optional fields still holds; drop an empty suffix when the page is built. Tell
the AI in the prompt to put `%`, `+`, `k` in the suffix, never in the label.

Client websites: the fill puts client sites into job bullets. Fix: put each client site into `projects` with
`client: true` and its link, when the link is in the CV text (links come from `cvLinks`, never from the AI). The job
keeps one bullet that names the work, not each site.

Done when: `apps/builder/lib/ai/cv-build.test.ts` has a case for each: a stat with `%` in the suffix and a clean
label, and a CV with two client sites that become two client projects.

## Checks before each part is done

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm validate
pnpm check:demo-data
pnpm build:site
pnpm build:builder
pnpm test:e2e
```
