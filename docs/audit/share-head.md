# Audit 1.1 share previews and 1.2 icons, manifest, head files

Method: built sites in SCRATCH/sites (classic, terminal, forge, paper, studio, root, nourl, full) plus two extra builds made from `full` with real uploads: `media` (site.ogImage 1600x900 JPEG, 256 px PNG favicon, post covers 1200x630 and 300x200) and `mediano` (same, no site.url). Heads parsed with python html.parser (tools/head.py, headaudit.py, consist.py). Files measured by reading real bytes (ICO directory, PNG IHDR). Templates rendered in Playwright Chromium from the repo's own `SHARE_TEMPLATES` (bundled with rolldown), text boxes measured with getBoundingClientRect. PNGs: SCRATCH/audit/shots/share/ (contact sheet `_contact1.png`). Platform rules are from my own knowledge, NOT re-checked online (Facebook Sharing Debugger docs, LinkedIn Post Inspector docs, X cards docs, Slack/Discord/WhatsApp behaviour). fa-sites was left clean (`git status --short` empty).

## Findings

### og:url is never written

- Severity: medium
- Where: apps/site/lib/metadata.ts (metadataFor, postMetadata, listMetadata build `openGraph` with no `url`)
- Proof: every built page (all variants, home, blog, posts, section pages, /ar/, /es/) lacks `og:url`; headaudit "missing" list shows `og:url` on all 17 pages of `media`. canonical is correct.
- Who it hurts: visitor sharing a link. Facebook and LinkedIn fall back to the canonical/fetched URL, so the card usually works, but variants of the URL (query strings, http/https) are not merged into one share.
- Suggested fix: add `url` to `openGraph` (same path as `alternates.canonical`, resolved against metadataBase) in the three functions, only when site.url is set.

### Default site (no uploads) has no share image and an icon only as an inline SVG

- Severity: medium
- Where: apps/site/lib/metadata.ts (`share` is null without site.ogImage; `defaultFavicon` data: URI); apps/site/lib/site-files.ts
- Proof: classic/terminal/forge/paper/studio/root/nourl/full: no og:image, no og:image:width/height/alt, no twitter:image, `twitter:card=summary` on every page; `<link rel=icon href="data:image/svg+xml,...">`, no apple-touch-icon.png in the output folder; /favicon.ico is a 32 px plain accent dot (303 bytes, no initials).
- Who it hurts: every person who does not make a share image: link cards are text only. Search engines and older Safari ignore a data: SVG icon and take the plain dot from /favicon.ico; iPhone home-screen gets a page screenshot.
- Suggested fix: tags are correct without a file, so not a bug. Ask Fable whether the first-run flow or Score should push people to make a share image and favicon (the Site step templates do it in two clicks).

### Wrong or tiny share image is accepted without a warning

- Severity: medium
- Where: apps/builder/components/schema-form.tsx:117-120 (`ogImage: { maxSide: 1600, type: 'image/jpeg' }`), apps/builder/lib/image.ts, apps/builder/lib/image-crop.ts:9-12, apps/builder/lib/site-kit/warnings.ts
- Proof (code reading, builder not run): upload goes through `reencode`: every type (PNG, WebP, GIF first frame, SVG rasterised at >=512 px) becomes JPEG, long side capped at 1600, never enlarged, transparency becomes white. The crop dialog starts at 16:9 (1.78); ratios offered are Free, 1:1, 4:3, 16:9; no 1.91:1; "Skip" keeps the whole picture. No warning exists for size or ratio (`warnings.ts` checks title, description, url only; the score check seo-share-image only tests presence). The server re-measures the true size from the bytes (apps/builder/app/api/assets/route.ts, image-bytes.ts), so og:image:width/height are always true (verified in `media`: tags 1600x900, 1200x630, 300x200 equal the real files).
- Who it hurts: person building a site. A 300x200 or square picture still yields `twitter:card=summary_large_image` with a tiny image (media/blog/small-pages: 300x200 in a large card). Facebook ignores images under 200x200 and shows small thumbnails under 600x315; X wants at least 300x157; LinkedIn and Facebook crop to about 1.91:1, so a 1:1 or 4:3 image loses its edges.
- Suggested fix: add a builder warning when the share image is under 1200x630 (or 600x315) or its ratio is far from 1.91:1; or add a 1.91:1 crop option and make it the ogImage default; use `summary` when the image is under about 300 px wide.

### Share image file types are not checked for hand-edited configs

- Severity: low
- Where: packages/schema/src/config.ts:583-584 (ref check only tests that the asset exists); apps/site/lib/metadata.ts `file()`
- Proof: `site.ogImage` or a post `cover` pointing at a WebP, GIF, SVG or MP4 asset is emitted as og:image as is; `pnpm validate` accepts it. The builder never makes this (JPEG forced), but a config edited by hand or by an agent can. SVG is not accepted by Facebook, LinkedIn, X, Slack or WhatsApp; WebP is flaky on WhatsApp (from knowledge).
- Who it hurts: person who edits the config by hand.
- Suggested fix: in `file()` skip the image unless the path ends in .png or .jpg (one line plus a test).

### Share-image templates break on long single words, CJK text and the band photo

- Severity: medium
- Where: apps/builder/lib/site-kit/templates.ts `wrap()` (lines 17-31) and the band, orbit, editorial, poster, split, centered, terminal draw functions
- Proof: rendered 8 templates x 6 cases (4-letter name, 40 letters with spaces, 40 letters one word, long headline, Arabic, Japanese) with tools/tpl-render.mjs, shots in SCRATCH/audit/shots/share/. Output size is 1200x630 for all templates.
  - A one-word name of 40 letters runs off the right edge in band, centered, split, editorial, terminal, orbit and poster (broadsheet is fine). `wrap` breaks only at spaces and counts characters, not width.
  - A Japanese name and headline (no spaces, so one "word") run off the edges in all 8 templates (band, centered, split, editorial, terminal, orbit, poster, broadsheet). See _contact1.png bottom right (centered-cjk): headline clipped on both sides.
  - Band with a photo: an 18-character name ("a long full name") runs into the photo ring (band-normal-photo.png); editorial with a photo and the same name touches it; band with the 40-letter name and the Arabic name too.
  - 40 letters with spaces: no edge overflow, the name is cut with an ellipsis after 2 lines (acceptable). Overlap hits for poster, split and orbit short names are bounding-box overlaps of descenders only; checked by eye (poster-short4.png, poster-longhead.png fine).
  - Arabic (rtl): shapes and bidi are right, but all templates keep the text left-aligned at the left margin (no direction or anchor flip) and the "..." lands at the left end of a line. Readable, looks left-to-right.
- Who it hurts: a person with a long or CJK name or headline (the builder offers Japanese, Korean and Chinese); the share card is cut off and they may not notice.
- Suggested fix: make `wrap` break over-long words and CJK text by estimated width (about 1 em per CJK char), shrink the font to fit, and narrow the band name limit when the photo is on. Test: a 40-letter word and a CJK string, estimated width <= slot.

### apple-touch-icon is the favicon PNG copied as is (for Fable to decide)

- Severity: medium
- Where: apps/site/lib/file-route.ts (comment "shortcut: ... not resized to 180 px"), apps/site/lib/site-files.ts, apps/builder/components/schema-form.tsx:117 (favicon limit 256 px, PNG)
- Proof: `media` build: favicon upload 256x256 PNG (IHDR 256x256, colour type 6 = RGBA) gives apple-touch-icon.png byte for byte the same file, 4357 bytes, 256x256. `<link rel=apple-touch-icon href=/portfolio/apple-touch-icon.png>` has no sizes. The builder never upscales, so a 32 or 64 px favicon becomes a 32 or 64 px apple icon.
- What iOS expects (from knowledge, not re-checked online): a PNG, 180x180 for current iPhones (167 iPad Pro, 152 iPad), opaque. iOS scales a bigger image down fine, so 256 works; a small one is upscaled and blurry; transparent pixels are filled black. The builder's own favicon templates (apps/builder/lib/site-kit/templates.ts faviconSvg, circle etc.) are transparent outside the shape, so the home-screen icon of anyone using a shaped template gets black corners.
- Who it hurts: visitors who add the site to the iPhone home screen; a person with a small or transparent favicon.
- Suggested fix (Fable to decide): resize and flatten to 180x180 on a solid background. Options: (a) in the builder when the favicon is saved (canvas, no dependency): save a second opaque 180 px upload and name it in the config (a new optional field, additive); (b) at build time with sharp (not a site dependency today); (c) leave and document.

### favicon.ico: valid

- Severity: none (checked)
- Where: media/portfolio/favicon.ico, classic/portfolio/favicon.ico
- Proof: ICO header reserved 0, type 1, count 1; entry width/height byte 0 (= 256) for the 256 px favicon, 32 for the default dot; entry data starts with the PNG signature; IHDR inside equals the entry size; 32 bpp.

### Manifest: valid; one icon only, fixed light colours

- Severity: low
- Where: apps/site/lib/site-files.ts `manifest()`
- Proof: site.webmanifest is valid JSON in all 10 builds. `start_url "."` and `src "uploads/fav-256.png"` are relative to /portfolio/site.webmanifest, so they resolve under the base path; no `scope` (defaults to /portfolio/). `sizes "256x256"` equals the real PNG. `display: browser`, so no install prompt. background_color and theme_color equal the page body background in light mode for all 5 themes (tools/bgcheck.mjs: classic #fcfcfe, terminal #f4f1e6, forge #eef1f5, paper #f6f4ef, studio #eef0f2); in dark mode the page is dark but the manifest stays light (documented in code). No `<meta name=theme-color>`. `short_name` is profile.name (could be long); `icons` has one entry (no 192/512) and is empty without a PNG-able favicon.
- Who it hurts: nobody now (display is browser).
- Suggested fix: none for launch.

### robots.txt and sitemap.xml: correct, one structural note

- Severity: low
- Where: apps/site/lib/site-files.ts `sitemap()`; build output robots.txt
- Proof (consist.py over full, media, root, studio): every sitemap URL is a built page and every built page except 404 is listed (15 of 15 in full: /ar/, /es/, blog, posts, /projects/ and their translated copies; 4 of 4 in root and studio); no draft (`not-ready` absent), no 404, no duplicates, all absolute with site.url and the base path. No lastmod (optional) and no xhtml:link hreflang entries (the HTML ones are enough). robots.txt: `User-agent: *`, `Allow: /`, `Sitemap: <absolute>`. Without site.url (mediano): no sitemap.xml, no Sitemap line, nothing broken or relative.
- Note: with a base path, robots.txt sits at /portfolio/robots.txt; crawlers read it only at the host root, so on GitHub Pages project sites it is ignored (harmless: it only allows everything) and the Sitemap line is not discovered; the person must submit the sitemap in Search Console.
- Suggested fix: one docs line in docs/deploy-github-pages.md if not there.

### Canonical, hreflang, lang, dir: correct

- Severity: none (checked)
- Where: all pages of full, media, root, studio
- Proof: consist.py: canonical equals the page's own absolute URL (with /portfolio/) on every page; hreflang (en, ar, es, x-default) on every page of a site with translations, each target exists, self-reference present, every pair reciprocal; x-default points to the main-language page, also for blog list, posts and /projects/. `<html lang dir>`: en/ltr, es/ltr, ar/rtl everywhere. Without site.url (mediano) no canonical and no hreflang are written, nothing relative. Heads of the 5 themes are identical apart from the default favicon colour.

### 404 page head

- Severity: none (checked)
- Proof: `robots noindex`, title, manifest link, favicon; no description and no og tags (right for a 404). Both 404.html and 404/index.html carry the same head.

### Post and list pages: tags right; cover falls back to the site image

- Severity: none (checked)
- Where: apps/site/lib/metadata.ts postMetadata, listMetadata
- Proof: `media`: before-i-ship has og:type article, article:published_time 2026-04-02, og:title "Post · Site", og:description = summary, og:image = absolute https://example.com/portfolio/uploads/cover-post.jpg with 1200x630 (equals the file), card summary_large_image; a post without a picture cover uses site.ogImage; a built-in cover (the demo) gives no image and no broken URL. All of /ar/ and /es/ pages carry the same set with their own canonical.
- Note (low): post title is `<post> · <site title>` and reaches 64 characters in Spanish (over the 60 Google shows); the builder warning only checks site.title.

### Other optional tags missing

- Severity: low
- Where: apps/site/lib/metadata.ts
- Proof: no og:site_name, og:locale, twitter:image:alt, og:image:type or twitter:site on any page. og:image:alt and width/height exist whenever an image does. X reads alt from twitter:image:alt (from memory).
- Suggested fix: add og:site_name (= site.title), og:locale per language and twitter:image:alt if cheap.

### Title and description lengths

- Severity: none (checked)
- Proof: demo home title 30, description 59, blog titles 37 to 64, under the builder's warning limits (title 60 and description 160 in apps/builder/lib/site-kit/warnings.ts; schema maxima 120 and 300). og:description carries the full description.

### JSON-LD

- Severity: none (checked), one low note
- Where: apps/site/lib/site-files.ts personJsonLd
- Proof: every page's block parses; Person with name, jobTitle, url, sameAs; no empty fields; `<` escaped. The same Person block is on blog posts, list pages and the 404 page too.
- Suggested fix: none needed.

### Preconnect link to "/"

- Severity: low
- Where: every page head `<link rel="preconnect" href="/" crossorigin>` (from Next)
- Proof: head dump of all pages. Points at the page's own origin; no effect.
- Suggested fix: none.

## Summary

Checked: 1.1 and 1.2 across 10 builds, 17 pages each for the full site. Real bugs: 0 blockers, 0 high, 5 medium, 4 low, rest checked fine.
