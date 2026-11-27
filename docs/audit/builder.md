# Audit: builder flows a stranger will try (1.10), builder speed and memory (1.3), upload checks (1.3)

Worktree `fa-w4` at `94ba49c`. Builder run as `next dev --hostname 127.0.0.1 --port 3400` (the same command `pnpm dev:builder` runs, on another port), with `PF_SITE_DIR` = a scratch copy of `apps/site`, `PF_SETTINGS_FILE` = a scratch file and `PF_EXPORT_DIR` set per test. `PF_SITE_DIR` was unset only for the Export runs. Chromium from the repo's Playwright 1.65, a new context (empty profile) for every run, locales `en-US` and `de-DE`. No real AI was connected and no key was typed. The fake test provider (`PF_AI_FAKE=1`) was used only to see the "AI connected" screens. "Save to site" was never clicked. Scripts are in `SCRATCH/bscripts/`; screenshots are in `SCRATCH/audit/shots/builder/`. The Export runs saved the unchanged demo draft into the worktree's own `apps/site` and built it there; `git status` in the worktree was clean afterwards and `apps/site/out` and `.next` were removed. Timings come from a dev server on a machine where other worktrees were installing and testing at the same time. The memory run edited only the Name field.

Counts: 0 blocker, 1 high, 5 medium, 7 low.

---

### A replaced picture keeps asking for alt text, the draft stops saving, and a reload loses every edit since

- Severity: high
- Where: `apps/builder/lib/store.ts:105-107` (`persist` returns early while `snap.issues.length`), `apps/builder/lib/check.ts` (the draft check covers every `assets` entry; `pruneAssets` runs only on Save to site, `app/api/site/route.ts:48`)
- Proof: `SCRATCH/bscripts/probe5.mjs`. Profile, Avatar, "Upload a picture": upload `big-noise.png`, then `gps photo.jpg` into the same field, write alt text for the second, change Name and Headline, reload. Output:
  `status before reload: Not saved: fix the problems`
  `select options: [..., "Upload: Picture with no description (58ba7a)", "Upload: A test picture"]`
  `after reload name = Hassaan | headline = Full-stack developer | avatar = builtin:pixel-scene-alpine-lake`
  The first picture is no longer used anywhere, but the problem bar still says `assets.58ba7acea7f6c9bb.alt: Add alt text or mark the image as decorative` (screenshot `alt-banner-en-US.png`, `stuck-before-reload.png`). The same happens for videos: three covers uploaded in a row gave three alt-text problems (`video-en-US-fake.mp4.png`). The problem has no field to open, as no step shows an `assets.*` path (`lib/problems.ts:45`). A way out exists but nothing points to it: `SCRATCH/bscripts/i-more.mjs escape` picked the unused upload again in the Avatar select, ticked "Decorative", picked the second picture again, and the status went to `Saved` (`escape-route.png`).
- Who it hurts: person building a site. Anyone who picks the wrong photo first and then the right one is stuck on "Not saved", and the browser drops all edits on the next reload or crash.
- Suggested fix: run the draft check on the config with unused uploads dropped (`pruneAssets(config)` before `check`, or skip `assets.*` issues whose id no field uses), and keep the uploaded entry only while a field points at it. Add a store test: upload A, then B, describe B only, and expect `save: 'saved'`.

### Error messages stay English in every other builder language

- Severity: medium
- Where: `apps/builder/lib/image.ts:43,70`, `apps/builder/lib/image-bytes.ts:7` (`GIF_TOO_BIG`), `apps/builder/app/api/assets/route.ts:21,24,34`, `apps/builder/app/api/site/route.ts:26-31`, `apps/builder/lib/export/folder.ts:113-190` (every `no(...)`), `apps/builder/lib/export/handler.ts:28-35,77,79`, `apps/builder/lib/ai/cli.ts:325`, `apps/builder/lib/ai/providers/http.ts:162`, `openai-compatible.ts:84`, the schema messages shown by `components/problems.tsx`
- Proof: with the browser on `de-DE` (the builder chose German by itself):
  - upload a text file named `.png`: `This file is not a picture the browser can read`; an 8.4 MB GIF: `GIF too big: max 5 MB and 4000 px a side` (`SCRATCH/bscripts/probe4.mjs de-DE`)
  - problem bar: `assets.58ba….alt: Add alt text or mark the image as decorative`, and status `Nicht gespeichert: Probleme beheben` beside it
  - Load from site with a bad theme: `look.theme: Invalid option: expected one of "classic"|"terminal"|"forge"|"paper"|"studio"` (`load-schemaBad-de-DE.png`); with no saved file: `No saved config yet` (`load-missing-de-DE.png`); a new profile with a broken site file: the German sentence ends in English `The saved config is not valid JSON`
  - AI helper, Claude picked: `Claude is not connected. Press Connect.`; API key picked: `Add your API key first.`, although `de.ts:727` has `addKey: 'Füge zuerst deinen API-Schlüssel hinzu.'` (`components/ai-connect.tsx:582` shows the server's English `current.message` before `t.addKey`)
  - many pictures (German): `Nicht hinzugefügt: not-a-picture.png: This file is not a picture the browser can read big.gif: GIF too big: max 5 MB and 4000 px a side` (`many-de-DE.png`)
  - Export dialog: `Export cannot write to SCRATCH/...\Documents: it is not empty and holds no earlier export (no valid .portfolioforge-export file). Pick an empty folder.` inside the German dialog (`SCRATCH/refused.log`)
    The build messages already have this solved: the route sends English and `lib/export/build-text.ts` maps it to the builder language.
- Who it hurts: person building a site in any of the 10 other languages, exactly when something went wrong.
- Suggested fix: send a code (or the English source string, as `buildText` does) from the server and client throws, and look the words up in `lib/i18n/*.ts`; in `ai-connect.tsx` show `t.addKey` / a translated "not connected" before `current.message`.

### Two tabs: the tab that saves last silently throws away the other tab's edits

- Severity: medium
- Where: `apps/builder/lib/store.ts:104-133` (one `localStorage` draft, no `storage` event listener anywhere in `apps/builder`: `grep -rn "'storage'"` finds none)
- Proof: `SCRATCH/bscripts/b-edits.mjs`. Tab 1 sets Name to "Edited in tab 1"; tab 2 (opened before) still shows the old name, then changes Headline. Tab 1 reloaded: `name = Typed then reload after 1s | headline = Headline from tab 2`. The tab 1 name edit is gone, and no tab said anything.
- Who it hurts: person building a site who opens the builder twice (a second window, a bookmark, a reopened tab).
- Suggested fix: listen for the `storage` event on `pf-builder-config`; when another tab saves, show a notice ("This draft was changed in another tab") with a button to load it, and stop autosaving in this tab until the person picks.

### Video upload: XMP location in a `uuid` box (and GPS tracks) survive the metadata blanking

- Severity: medium
- Where: `apps/builder/lib/video-file.ts:12-14` (`PRIVATE_BOXES = udta, meta`; only the root, `moov` and `trak` are walked)
- Proof: test MP4s made with ffmpeg (`-metadata location=… title=…`), plus one with a top-level XMP `uuid` box (`BE7ACFCB-97A9-42E8-9C71-999491E3AFAC`) holding `exif:GPSLatitude`. Uploaded through a project cover in the builder, and also run through `blankMetadata` directly (`SCRATCH/bscripts/vf/`). `SCRATCH/bscripts/inspect_uploads.py`:
  `clip-vp9.mp4 … moov > free 211 (zeroed) | markers found: none` (udta with `loci` and title blanked: correct)
  `clip-xmp.mp4 … moov > free 168 (zeroed), uuid 163 | markers found: ['GPS', 'xmpmeta', '48,51.4N']`
  The same bytes were stored by the builder itself: the three clips uploaded through a project cover (`i-more.mjs video`) were stored at exactly the source sizes (10960, 13096, 11123 bytes) with `udta` turned into a zeroed `free` box, and `b6415d778f1a4c9f.mp4` still holds the `uuid` box with `48,51.4N`. Adobe tools and several cameras write XMP this way; action cameras and drones also store GPS as a timed metadata track (`gpmd` and similar) whose samples sit in `mdat`, which is never touched.
- Who it hurts: person building a site, and visitors can read where the video was filmed.
- Suggested fix: also blank top-level and `moov`-level `uuid` boxes whose UUID is the XMP one, and say in AGENTS.md/SECURITY.md that a GPS track inside the video stream is not removed (or drop `trak`s whose handler is `meta`/`gpmd`).

### An upload lands in apps/site/public/uploads at once and stays there when it is not used and not saved

- Severity: medium
- Where: `apps/builder/app/api/assets/route.ts:27-37` writes on upload; only `PUT /api/site` (Save to site, Export) deletes unused files (`route.ts:70-72`)
- Proof: `grep` finds no clean-up of `public/uploads` in `apps/site` (its `build` is plain `next build`, which copies `public/` as it is). After the upload runs, with no Save, `SCRATCH/builder-site/public/uploads` held `58ba7acea7f6c9bb.webp`, `59dc0c6d9def6b7d.webp`, `6988943ccb557c83.webp`, `fb19f4688ca1fa92.webp`, `7d64188eda8d2b9f.gif`, three `.mp4` files and their posters, though the draft used at most one of each. `docs/deploy-github-pages.md:7` tells the person to push the repo, and `pnpm build:site` copies `public/` into `out/`.
- Who it hurts: person building a site. A photo tried and then dropped (the wrong one, a private one) is pushed to a public GitHub repo and published under an unlinked address, unless the person happens to press Save to site afterwards.
- Suggested fix: keep new uploads out of the published folder until Save (for example `public/uploads/.staged/`, which Save moves in), or prune unused hash-named files when the builder starts and before `build:site`.

### The problem bar shows raw config paths for pictures

- Severity: medium
- Where: `apps/builder/lib/problems.ts:44-47` ("A path no step shows (an upload entry) stays as it is")
- Proof: `alt-banner-en-US.png`, `video-banner-en-US.png`: `assets.0756ef10d991a71c.alt: Add alt text or mark the image as decorative`. Load from site with a bad value: `look.theme: Invalid option: expected one of "classic"|…` with no hint to open Design.
- Who it hurts: person building a site (a stranger cannot tell which picture `0756ef10d991a71c` is).
- Suggested fix: name the picture by where it is used (`usedAt` in `lib/site-api.ts:13` already does this) or by "the picture you uploaded last", and make the item open that field.

### Some errors say what happened but not what to do

- Severity: low
- Where: `lib/image.ts:43`, `lib/i18n/en.ts:223` (`notVideo`), `app/api/site/route.ts:26,31`, `lib/export/folder.ts` (`it is your home folder, or holds it.`, `it is the PortfolioForge repo, or holds it.`, `it is a drive root.`)
- Proof: wrong-type picture: `This file is not a picture the browser can read`; text file named `.mp4` in a video field: `This file is not an MP4 video the browser can play` (`video-field-en-US-fake.mp4.png`); MP4 in the avatar field (picture only): `This file is not a picture the browser can read`; Load with no saved site: `No saved config yet`; Export to the home folder: `Export cannot write to SCRATCH/...: it is your home folder, or holds it.` (`SCRATCH/refused.log`). Good examples already in the code: the "not empty" folder message ends with "Pick an empty folder.", and the CV error ends with "Paste the text instead."
- Who it hurts: person building a site.
- Suggested fix: add the next step to each: "Use a PNG, JPG, WebP, GIF or SVG.", "Use an MP4 (H.264) video.", "Press Save to site first.", "Pick an empty folder outside it, for example a new folder in Documents."

### A reload within 0.3 s of typing loses the last change

- Severity: low
- Where: `apps/builder/lib/store.ts:16,150` (`SAVE_DELAY_MS = 300`, no flush on `pagehide`/`beforeunload`)
- Proof: `b-edits.mjs`: fill Name "Typed then reload at once", reload at once (the browser's leave prompt accepted): `after immediate reload name = Hassaan R2N29` (the value before). With a 1 s wait: kept.
- Who it hurts: person building a site (rare: a fast Ctrl+R or closing the tab right after typing).
- Suggested fix: call `persist()` from a `pagehide` listener when a save is pending.

### Score: "Stats: replace the sample text" opens the section heading, not a field

- Severity: low
- Where: `apps/builder/lib/score/missing.ts:48,63` (path `sections[i].content`)
- Proof: `SCRATCH/bscripts/e-score.mjs`: 17 suggestions, 16 land on the right field (Avatar select, Bio 1, Company, Description, Web address, Link of "Tiny CRM", Social image, Favicon…); `#14 "Stats: replace the sample text." -> H2 label="Stats"`.
- Who it hurts: person building a site.
- Suggested fix: point the sample-content path at the first item's first text field (`sections[i].content.items[0].label`).

### Export while PF_SITE_DIR is set saves the draft first, then refuses; messages name apps/site

- Severity: low
- Where: `apps/builder/components/export-dialog.tsx:98` (save before the POST), `lib/export/build.ts:72`; strings `exporter.saving`, `savesFirst`, `bar.siteFailed` say `apps/site`
- Proof: with `PF_SITE_DIR` set, Export in German: the dialog said `Export ist aus, solange PF_SITE_DIR gesetzt ist.`, and the scratch site's `portfolio.config.json` mtime moved to the click time (04:51). The dialog still says "Jede Schaltfläche speichert den Entwurf zuerst in apps/site" while the builder writes to the scratch folder.
- Who it hurts: contributor (PF_SITE_DIR is a test setting).
- Suggested fix: have `GET /api/export` report `siteDirSet` as a problem so the buttons are off before anything is saved; use `{folder}` (`siteFolder()`) in those strings.

### The builder dev server once went into an endless reload loop

- Severity: low
- Where: `next dev` of `apps/builder` (Turbopack HMR), right after an Export had built the site
- Proof (not reproduced): `SCRATCH/builder-dev-ref.log`: 945 lines of `✓ Compiled in 4ms` / `GET / 200`; a fresh browser saw 43 main-frame navigations in 8 s (`probe6.mjs`) and `page.goto` timed out after 180 s. It happened in two server starts in a row (export folder = `SCRATCH/...\Documents`, then the repo root). It did not come back after those processes were stopped: four more starts with the same folders gave 2 navigations each (`loop.sh`, `loop2.sh`). Cause not found; the audit's own force-kill and a 2 s restart between runs may have caused it, and the link to the Export run before it is a guess.
- Who it hurts: person building a site (the builder page never settles; a restart fixes it).
- Suggested fix: try to reproduce: Export to a folder, stop the builder, start it again and open it; check whether files under `apps/site/.next` or `apps/site/out` that the build is still writing are in the builder's watch set (Turbopack root is the monorepo).

### The export folder field takes a relative path, says "Folder saved." and then refuses it

- Severity: low
- Where: `apps/builder/components/export-dialog.tsx:69-74`, `apps/builder/lib/settings.ts` (`exportDir`), `lib/export/folder.ts:112`
- Proof: `i-more.mjs folder` (no `PF_EXPORT_DIR`): typing `export` and pressing Save folder shows `Folder saved.` together with `Export cannot write to <repo>\apps\builder\export: it is inside the PortfolioForge repo. Use its export folder, or a folder outside the repo.` The word `export` was read from `apps/builder`, not from the repo root the hint ("Empty: the export folder in this repo") talks about. Typing the home folder: `Folder saved.` plus `it is your home folder, or holds it.` Export stays off in both cases, so nothing is written.
- Who it hurts: person building a site.
- Suggested fix: refuse to save a relative or refused folder (say why and keep the old one), or resolve a relative path from the repo root.

### Cold first screen of `pnpm dev:builder` takes about 28 s with a blank tab

- Severity: low
- Where: `pnpm dev:builder` (`next dev`), first request
- Proof: `SCRATCH/bscripts/a-wizard.mjs` (other worktrees were busy at the time): first open after the server is ready: wizard visible after 28.3 s, preview heading after 37.7 s (FCP 21.2 s). Warm (second profile): wizard 4.9 s, preview 6.3 s, FCP 1.8 s.
- Who it hurts: person building a site (the first time; the tab just spins, so it may look broken).
- Suggested fix: say in README / `docs/start-without-coding.md` that the first open takes up to a minute while the builder compiles; or offer a `pnpm builder` that runs `next build && next start`.

---

## Checked and fine

- Welcome wizard, empty profile, no AI (en and de): step 1 "Start your portfolio" with Name (required) and Headline, a line that what you type stays on this computer, and a link to the AI helper step; step 2 theme cards; Back, Next, Skip; Next with an empty Name is stopped by the browser's own required check; after the last step it closes and does not show again after a reload (`wizard after reload: 0`). The German wizard is fully German. Screenshots `wizard-1-*.png`, `wizard-2-*.png`.
- Wizard with an AI connected (fake test provider): step 1 shows "Fill from my CV" (CV file, CV text, "Read my CV" off while the text is empty, and "This sends your CV text to … Nothing is sent until you press the button."). `wizard-1-ai-connected.png`.
- "Connect an AI" screens: Claude program, Codex (Experimental), API key (Anthropic, OpenAI, Google Gemini, OpenAI-compatible) each say what is used and where the key goes ("Save writes it to .portfolioforge.local.json on this computer. It is never in your portfolio, the site or this browser."). No key was typed. German text correct except the two lines in the medium finding above.
- Undo and Redo: buttons and Ctrl+Z / Ctrl+Shift+Z step back and forth (`v0 R2N29 -> R1N29 -> R2N29`); typing in one field is grouped into one step per burst (90 changes in 3 bursts = 3 steps); after a reload Undo still works (history in sessionStorage).
- Reload in the middle of an edit (after 1 s): the draft is kept; the browser's own leave prompt shows while the draft differs from the site.
- Load from site: loads the saved site; Undo brings the draft back (`after undo: name=Draft name`). A failed Load click (bad JSON, bad value, no file) leaves the draft alone and shows the reason in the bar. On a new profile with a broken site file the builder turns "Save to site" off with "Try again" / "Allow saving over it" (seen only on that start, not after a failed Load click).
- Preview update after a change: 504 to 844 ms from typing a name to the preview heading showing it (5 edits, dev server).
- Memory after 30 changes, leak check: JS heap after GC 53.2 MB before, 54.4 MB after 30, 55.3 MB after 60, 53.2 MB after 90 changes; preview iframe 97.4 MB throughout; event listeners 1595 throughout; documents 2, frames 2. DOM nodes rise by 1 per change (5562 to 5652 over 90 changes), which is negligible. No leak.
- Photo uploads (picked through the Avatar field, crop skipped): a 30 MB 4000x3000 PNG became `WEBP 2000x1500`; a 26 MB 6000x4000 JPEG `WEBP 2000x1333`; a 3000x2000 JPEG with an EXIF APP1 (Make "TestCam", GPS IFD N 48°51', E 2°17') became `WEBP 2000x1333 chunks=['VP8X','ICCP','VP8 ']`; no `Exif`, `TestCam`, XMP or GPS bytes in any stored file (`inspect_uploads.py`). Every stored picture is WebP, at most 2000 px a side, under 5 MB (largest 1.6 MB).
- GIF: an 8.4 MB GIF is refused before upload; a small GIF is stored byte for byte (14152 bytes, same as sent).
- Strange names: five different pictures named `my photo (1).jpg`, `фото 写真 ü.jpg`, `..jpg`, `.._.._evil.jpg`, `a..b.jpg` each gave `POST /api/assets 200` with its own hash name (`22516df5f33a776d.webp`, `63f61ecbf74a2458.webp`, `65e228cef0310802.webp`, `2d6437ff87e97061.webp`, `c4afcc171d5b11b5.webp`) and nothing else in the folder (`i-more.mjs names`); a buffer named `../../../etc/passwd.png` also uploaded normally. The browser sends only the bytes (`postImage` posts a Blob, no name), the server names the file by its hash and serves only `NAME`-shaped names. The same picture twice makes one file.
- Wrong type: a text file named `.png` or `.mp4` is refused with a message and nothing is written.
- Many pictures (a project's gallery, en and de): a batch of 6 (text named `.png`, 8.4 MB GIF, Unicode-named JPEG, MP4, small GIF, EXIF JPEG) added the 3 good ones and named each refused file with its reason (`many-en-US.png`); the wording is in the i18n finding above.
- CV file field (Site): a 6 MB PDF, a text file named `.pdf` and a JPEG are refused in the browser with `Use a PDF under 5 MB` / `Nimm ein PDF unter 5 MB` and nothing is sent; a small PDF named `small cv ü (1).pdf` is stored as `5a838678058f6de3.pdf`, byte for byte as the hint says.
- Favicon and social image: the EXIF JPEG became a 256x171 PNG and a 1600x1067 JFIF JPEG; neither holds `Exif`, `TestCam` or GPS bytes.
- MP4 uploads (through the builder): H.264 and VP9 test files with `udta` (`©nam`, `loci` location, comment): the stored file has `moov > free <same size> (zeroed)`, the same length as sent, no title or location bytes, and a WebP poster at the video's size. A text file named `.mp4` is refused.
- Export to an empty (new) folder: 55 s, "Exported to … DEPLOY.md in it says how to put it online."; the folder holds the site, `DEPLOY.md`, `README.md`, `.gitignore`, `.gitattributes`, `.nojekyll`, `.github/`, `.portfolioforge-export`.
- Export to the same folder again: 26 s; an edited `DEPLOY.md` is kept ("Kept your own version of: DEPLOY.md."), an extra file `my-file.txt` and a `.git/HEAD` stay untouched.
- Export to refused folders: the repo root ("it is the PortfolioForge repo, or holds it"), the home folder, a non-empty folder without a marker (`builder-files`, `Documents`) and a drive root (`D:\`): the buttons are off, the reason shows, and nothing is written (folder listing and the site config mtime are the same before and after, `UNCHANGED` in `SCRATCH/refused.log`).
- Not checked: "Get logo" and "Get screenshot" (they fetch from the network; covered by the security area), the `Download zip` and `GitHub README` buttons, Safari and Firefox.
- Score step: 71 of 100 on the untouched demo (Content 23, SEO 63, Accessibility 100, Design 100, "Local checks only"); the low Content number matches the sample text the page still has; the lines are in the builder language (German checked).
