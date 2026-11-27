# PortfolioForge launch audit

Run started 2026-11-27 03:40 (PST). Branch `run/final-audit`, from `studio-paper-rebuild` at `94ba49c`.

## 1. Ready to go live?

**The code: yes.** Of the 41 problems ranked "fix now", 38 are fixed and 3 are fixed in part (SPD-1, SPD-2, BLD-5; the rest of each is in part 5). Seven of the 38 are fixes to the docs only (SEC-7, SEC-8, SEC-10, OPT-8, BLD-13, SHR-8, OSS-3): the docs now say what the code does, and the code is the same. Each merge of a code fix adds or changes tests, and each fixer saved a run of the new test failing on the old code (in the run's scratch folder, not in the repo). All nine checks pass (part 8). Fable reviewed the full change; what it found is fixed in the last code commit.

**Not proven by this run:** the speed score (part 6 shows no clear change, and Midnight on a phone may be a little slower), Firefox (it did not start here), Safari's engine beyond a short test on an older build, the macOS and Linux start files, and the builder's "Download zip" and "GitHub README" buttons. See "Not checked" under Findings.

**The repo: not yet. You must do part 2 first.** The history holds your name, your email and words from your private list. Only you can decide how to publish it. Then wait for one green GitHub Pages run.

Nothing in "Left for later" stops the launch. Nothing was pushed or merged into `main`. Everything is on the branch `run/final-audit`.

## 2. Needs the author

Only you can do these. Do them before you make the repo public.

1. **Your name and email are in the history (SEC-1).** Your full name and your commit email are on nearly every commit, this run's commits too, and on the `v0.1.0` tag. Anyone can read them when the repo is public. To hide them, publish from a fresh repository with new history, or rewrite the history yourself. This run did not change history.
2. **Old commit messages match your private deny-list (SEC-2).** Two older commit messages match entry #3 of `.private-denylist.txt`. (One more matches entry #6, but that is the repo's own GitHub address, which is public anyway.) They are not passwords or keys. They are words you asked never to make public. Fixed on 2026-11-27 with the author's agreement: the two messages were rewritten (`git filter-branch --msg-filter`, files unchanged) and the clean history was pushed to a new private repo named `PortfolioForge`. The old repo was deleted. A scan of every commit message on its branches and tags finds no entry #3 match.
3. **Repo name and links (OSS-4, OSS-5).** The files point at the repo address, but the repo is not public yet. When you publish, check the address, turn on Discussions and private vulnerability reporting, and add `repository`, `homepage` and `bugs` to `package.json` if you want them.
4. **Wait for one green deploy before the launch.** A real CI run on GitHub passed on 2026-11-27 for this branch (`pull_request`, both jobs: `check` with every gate and e2e, and `game-previews`), in the old repo, with the same files as now. No real GitHub Pages deploy has run. After you push, the launch waits until one real Pages run is green, for this repo and for one exported site. If it fails on an action version, do OSS-1 first. On 2026-11-27 the GitHub README cards and the exported site files were made from the demo config for all five themes and checked: every card the README names exists, each card is under 300 KB with no script and no outside link, the exported `pages.yml` parses, has no build step, and uses pinned actions. The export and README e2e tests passed (34). Earlier real runs on GitHub (2026-11-23 and 24, older code): the Pages run stopped because Pages is not on for a private repo; CI failed on one e2e test (the activity tooltip in `site.spec.ts`) on Linux.
5. **The junk file in the repo root is deleted.** Its name started with `]` and it held nothing. Fable said to delete it, and the author agreed (2026-11-27).
6. **Before every push, press "Save to site" in the builder.** It removes pictures you tried but did not keep from `apps/site/public/uploads`. The built site now leaves them out by itself, but the repo still holds them until you save.

## 3. What was fixed

Each line says what was wrong, what changed, and the merge commit on `run/final-audit`. Each merge of a code fix adds or changes tests. Each fixer saved a run of the new test failing on the old code, in the run's scratch folder. Full details are under "Findings" below.

- **Builder saves (BLD-1, BLD-8)** `7ac5aa3`: a replaced picture no longer blocks saving; a reload right after typing keeps the last change.
- **Scenes load late (SPD-2, part)** `fb4b268`: a built-in scene outside the hero now loads when it comes near the screen.
- **Print and search (OPT-1, OPT-2, A11Y-1, A11Y-10)** `ccbd618`: printing shows all content; a long word no longer widens a blog post on a phone; the search button's name contains its visible text; the Classic phone menu says if it is open, closes on Escape and gives focus back.
- **Security (SEC-3, SEC-4, SEC-6, SEC-11)** `4a3e9f0`: `compare/` and other local folders are in `.gitignore`; the screenshot browser cannot reach local addresses by WebSocket; the site dev server listens on this computer only; a test checks that every builder route calls the guard.
- **Privacy and share tags (BLD-4, SHR-1, SHR-6)** `31f09a8`: video uploads also lose the XMP location box; pages write `og:url`; share pictures of a wrong type are not used.
- **Avatar (SPD-3, SPD-8)** `c41a067`: the Classic avatar shows before JavaScript runs and loads first; the pixel intro stays.
- **Share picture templates (SHR-4)** `802daec`: long words, Chinese, Japanese, Korean and right-to-left names fit their boxes.
- **Section pages, 404, Score (OPT-3, OPT-7, BLD-9)** `b70d1cb`: a section's own page shows every item; the 404 tab title says "not found"; the Score suggestion opens the right field.
- **Motion (A11Y-5, SPD-1 in part)** `e1ded4a`: the rotating headline plays one round and stops on the first key, tap or scroll; it and the globe stop when motion is off.
- **Link names (A11Y-2, A11Y-8)** `5b6396d`: every link's spoken name starts with its visible words.
- **Docs say what the code does (SEC-7, SEC-8, SEC-10, OPT-8, BLD-13, SHR-8, OSS-3)** `9cc0e5a`: `SECURITY.md`, `AGENTS.md`, the README, the deploy guide and the CHANGELOG.
- **Screenshots (OSS-2)** `89a7251`: new Paper and Studio pictures for the README, demo data only.
- **Problem bar (BLD-6)** `d765666`: a picture problem names the field that uses the picture and opens it.
- **Unused uploads (BLD-5)** `b5508e9`, `bd8ed82`: the built site leaves out uploads the page does not use.
- **Forge focus (A11Y-6, A11Y-7)** `0aa2ad2`: in Midnight, the focused link is never under the top bar or the phone dock.
- **Phones and large text (A11Y-3, A11Y-4, A11Y-9, OPT-4, OPT-5)** `b6721e2`: small links are at least 24 px tall; text size 24 no longer cuts text at 320 and 390 px wide in Classic, Terminal and Studio; Studio's phone link strip no longer sits under the Menu button; Studio's footer "none" draws no footer; Paper no longer offers the dashed ring, which drew nothing there.

## 4. What was checked and is fine

Seven auditors checked security, the builder, every option, phones and access, speed, sharing tags and the open-source files. What they found fine is listed under "Checked and fine" below. What nobody could check is under "Not checked".

## 5. Left for later

None of these stop the launch. Each one has a reason from Fable's ranking (see Decisions).

**Ranked "fix later" before the fixes started:**

- BLD-2, BLD-3, BLD-7, OPT-6, SHR-3, SHR-9, A11Y-12: they need new words in 11 languages or new screens. Too big for one run, and nothing breaks.
- SPD-4 (fonts move the page while they load): the fallback font needs tuning per theme, by eye.
- SPD-5, SPD-6, SPD-7, SPD-9, SEC-13 (page weight, unused CSS, content policy): larger rebuilds with no exact test.
- A11Y-11 (44 px tap targets): that is the AAA level and would restyle every theme. The AA level, 24 px, is fixed.
- SHR-2, SHR-7: the share tags are correct today. SHR-5: the apple icon stays a copy of the favicon.
- OSS-1, SEC-12 (GitHub Actions versions and rights): a workflow change cannot be proven without a real Actions run.
- SEC-5 (DNS rebinding window in the screenshot browser): documented, and TLS still blocks it.
- SEC-9, SEC-14: low risk and safe today.
- BLD-10, BLD-11, BLD-12, OSS-6: contributor paths, not reproduced, or nothing is written.

**Found after the fixes, left as is:**

- Midnight on a phone: blocking time 301 ms before, 655 ms after (middle of 3 runs each), score 56 to 46. The cause is not known. No single script grew. Merges that touch Midnight's page: `fb4b268` (scenes load late, so the page starts its scripts sooner), `e1ded4a` (motion) and `0aa2ad2` (focus). Profile Midnight on a slow phone before the next release.

**Found by the reviews, small, left as is:**

- SPD-1: the rotating headline now stops after one round. Main-thread time after the round is the same as with no headline. During the first 12 to 20 seconds on a slow phone it is unchanged.
- SPD-2: scenes below the first screen now load late. On a phone this saves about 485 KiB on the demo page in Midnight, Paper and Studio (two scenes). The smaller scene files for cards and avatars are not made.
- BLD-5: a tried upload still sits in `apps/site/public/uploads` until "Save to site". The deploy guide now says so.
- Share templates: a long row of emoji can still overflow; a cut can split a joined emoji.
- Section pages: with "Own page" on and 6 or fewer items, the home page shows "Show more" (it has no "View all" then). Midnight's wide experience track still shows one job at a time on the own page.
- Score: for a gallery's sample text the suggestion opens the Layout list, not a caption.
- Problem bar: two unused uploads that point at each other could loop; only a hand-written config can do that.
- Midnight: with the pill bar, a focused element can sit up to 0.75rem under the capsule (partial, allowed by WCAG 2.4.11).
- The builder's AI error says `http://localhost:…`; the docs say `127.0.0.1`. The draft is kept per address, so open the builder at the address the start file prints.
- Studio on a phone 480 px wide or less: the link strip is hidden and the Menu button lists the sections. Without JavaScript the menu cannot open, so there is no section list there.

## 6. Numbers

Lighthouse 12.8.2 on the demo page. The code before (`94ba49c`) and after (`b6721e2`) were built and measured one after the other, on the same computer, in the same hour, with no other test running. One run each. "Plain" is a server with no compression. "Gzip" compresses files, as GitHub Pages does. The score is out of 100; higher is better.

| Page             | Phone, plain | Desktop, plain | Phone, gzip | Desktop, gzip |
| ---------------- | ------------ | -------------- | ----------- | ------------- |
| Classic          | 29 to 28     | 66 to 54       | 44 to 40    | 63 to 61      |
| Terminal         | 59 to 58     | 83 to 86       | 60 to 62    | 80 to 86      |
| Midnight (Forge) | 55 to 36     | 87 to 57       | 42 to 46    | 61 to 66      |
| Paper            | 60 to 44     | 87 to 92       | 50 to 48    | 76 to 88      |
| Studio           | 50 to 51     | 87 to 91       | 40 to 59    | 94 to 98      |
| Blog post        | 58 to 42     | 92 to 84       | 52 to 45    | 94 to 90      |

**What these numbers say:** the speed score did not clearly change. On this computer the score moves by up to 35 points between two runs of the same code. Most of that is main-thread blocking time (the time the phone cannot answer a tap), which changes from run to run. An earlier pair of runs, made at different times while other work ran, showed large gains. This same-hour pair does not confirm them, so this report does not claim them.

In this pair, phone blocking time was higher after in 11 of 12 runs. All "before" runs went first, so a busier computer could explain it. To check, phone runs were made again for four pages, before and after in turns, 3 rounds each (middle value of 3):

| Page, phone, plain | Blocking time before | Blocking time after | Score before | Score after |
| ------------------ | -------------------- | ------------------- | ------------ | ----------- |
| Classic            | 4,450 ms             | 3,788 ms            | 30           | 30          |
| Midnight (Forge)   | 301 ms               | 655 ms              | 56           | 46          |
| Paper              | 412 ms               | 350 ms              | 55           | 57          |
| Blog post          | 366 ms               | 313 ms              | 57           | 62          |

Classic, Paper and the blog post did not get slower. Midnight was slower after in all 3 rounds. No single script explains it. It is in "Left for later".

**What did change, and does not move by chance:**

- Page weight on a phone, gzip: Midnight 1,197 KiB to 712 KiB, Paper 1,207 KiB to 722 KiB, Studio 1,176 KiB to 691 KiB (two scenes each), Terminal 1,074 KiB to 859 KiB (one scene). The cause is SPD-2: scenes below the first screen no longer load at the start. On desktop Midnight shows the same weight. Classic and the blog post are the same weight.
- Time until the largest content shows (LCP) on a phone, gzip: Classic 7.1 s to 5.3 s, Terminal 7.4 s to 4.8 s, Midnight 7.8 s to 4.8 s, Paper 8.3 s to 5.5 s, Studio 8.1 s to 5.2 s, blog post 6.0 s both.
- Accessibility, Best Practices and SEO: 100 on every page, before and after.
- Layout shift did not clearly change; it varies from run to run. Terminal and the blog post still move while fonts load (SPD-4, left for later).
- Classic on a phone is still slow (28 plain, 40 gzip). The rotating headline's first round and the large page cost the most (SPD-1, SPD-5 to SPD-7 in "Left for later").
- Accessibility checks (axe) run inside the e2e tests on every theme, palette and mode. They all pass.

## 7. Decisions

- **Lighthouse:** installed in a scratch folder outside the repo, one pinned version (12.8.2), run on Playwright's Chromium with error reporting off. Reason: the run needs real scores, and the repo's `package.json` and lockfile stay untouched.
- **Firefox:** installed as a Playwright browser at the repo's Playwright version, run ad hoc. No Firefox project added to the e2e config. Reason: Gecko is the one engine not yet covered. It did not start on this computer; see "Not checked".
- **Secret scan:** a git-grep pattern scan over every commit of every branch and tag (`git rev-list --all`), with commit, path and pattern name only, never the value. Reason: no scanner is installed, and going public publishes the whole history. It is a pattern scan, so it can miss secrets with no known shape.

- **Ranking (Fable, 05:30):** 41 fix now, 26 fix later, 4 need the author, 1 not a problem.
  - Needs the author: SEC-1, SEC-2 (only a fresh repository fixes history), OSS-4, OSS-5 (wait for the publish step).
  - Fix later: BLD-2, BLD-3, BLD-7, OPT-6, SHR-3, SHR-9, A11Y-12 (new strings in 11 languages or new UI, too wide for this run, nothing breaks); SPD-4 (font fallback needs tuning per theme and the author's eyes); SPD-5, SPD-6, SPD-7, SPD-9, SEC-13 (refactors with no exact test); A11Y-11 (44 px is AAA and restyles every theme); SHR-2, SHR-7 (tags are correct today); SHR-5 (see the apple icon); OSS-1, SEC-12 (a workflow change cannot be proven without a real Actions run); SEC-5 (documented limit, TLS still blocks it); SEC-9, SEC-14 (low, safe); BLD-10, BLD-11, BLD-12 (contributor only, not reproduced, or nothing written); OSS-6 (no test for a `.bat` wording).
  - Not a problem: OSS-7 (the fixed port is documented and the start files handle it).
- **apple-touch-icon:** stays a copy of the PNG favicon. AGENTS.md says so, and resizing at build time needs an image library.
- **GitHub action versions:** later. A deploy workflow change cannot be proven without a real Actions run. The author checks the first real Pages deploy before the launch.
- **SEC-2:** stays "Needs the author" as a publish gate, not a security hole. It is not a credential and no file matches.
- **Tap target size:** fix to 24 px, the WCAG 2.2 AA minimum. 44 px is AAA and would restyle every theme.
- **SPD-1:** real, not only a Lighthouse artefact. It is fixed only if one hero part explains most of the cost and an exact test exists. Otherwise it goes to later with the numbers.
- **Rotating headline (A11Y-5):** it now plays one round, rests on the first line, and stops at the first key press, tap or scroll. Reason: an endless rotation with no way to stop it fails WCAG 2.2.2 (Level A), and this copies the pattern the Terminal hero already uses.
- **Avatar intro (SPD-3):** the pixel intro stays. The picture is visible in the page HTML, and the intro plays only when the picture has not painted yet. Reason: removing a feature is not allowed in this run, and the bug can be fixed without it.
- **Blog post share picture (SHR-6):** a post cover may be WebP, because the builder saves post covers as WebP. The site share image stays PNG or JPEG. Reason: without this, no post made in the builder would keep its own share picture.
- **Unused uploads (BLD-5):** the build leaves unused uploads out of `apps/site/out` only. It does not delete files in `apps/site/public/uploads`. Reason: deleting the author's files at build time could lose a picture they still want. "Save to site" already removes them.
- **Studio phone strip (A11Y-9):** at 30rem (480 px) wide or less, the link strip is hidden and the Menu button lists the sections. Without JavaScript that menu does not open. Reason: the strip sat under the Menu button, and a hidden strip is better than links nobody can press.
- **Paper ring (OPT-5):** the builder no longer offers the dashed avatar ring in Paper. Reason: it drew nothing there. A config that holds it still validates.
- **Section pages (OPT-3):** a page that holds only one section never folds its list behind "Show more". Reason: the fix knows a section's own page by "one section on the page". A real home page with one section is rare, and then every item shows, so nothing is hidden.
- **Phone width fix scope (A11Y-4):** the fix also changed the classes in `intro-item.tsx` and in the clients and experience views, not only theme CSS. Reason: a long About line or name could not wrap at 320 px without them.
- **SPD-1:** accepted as fixed in part. The headline stops after one round, but the first round on a slow phone costs the same. Reason: the rest is the page size (SPD-5 to SPD-7), a larger rebuild.
- **Commit ids in audit notes:** removed from `docs/audit/LAUNCH_AUDIT.md` and `docs/audit/security.md` where they point at the deny-list matches. Reason: they lead straight to the private words.
- **Share template test name:** the test name changed from a three-part full name to "Hassaan Studio Lab". Reason: the demo person has a first name only.
- **Terminal layout shift on a phone:** an early Lighthouse run showed 0 before and 0.095 after. It is not from a fix. The same-hour runs show 0.095 before and after on the plain server (0.095 and 0.088 with gzip). With the web font held back 1.5 s, the code from before shifts 0.091 and the code after 0.092. It stays in SPD-4.
- **Speed numbers:** part 6 uses only the same-hour pair of runs. Reason: the earlier pair was made hours apart on a busy computer and showed gains the same-hour pair does not confirm.
- **Clock:** no new fixer after 09:45. A fix that is not merged and green by 10:15 goes to "Left for later".

## 8. Gates

All nine gates ran on `run/final-audit` at `858f174` (the code is the same as `b6721e2`; later commits change only the report, the audit notes and one demo name in a test; the quick gates (format, lint, typecheck, unit tests, validate, demo data) ran again at 08:04 after the test rename and passed, 4192 tests; both builds and e2e did not run again after it; the commits after 08:04 change only this report, and the quick gates passed again on them at 08:36). All passed.

| Gate                   | Result                                           | Time     |
| ---------------------- | ------------------------------------------------ | -------- |
| `pnpm format:check`    | pass                                             | 17 s     |
| `pnpm lint`            | pass                                             | 15 s     |
| `pnpm typecheck`       | pass                                             | 45 s     |
| `pnpm test`            | pass: 4192 tests passed, 3 skipped, in 143 files | 61 s     |
| `pnpm validate`        | pass                                             | 4 s      |
| `pnpm check:demo-data` | pass                                             | 1 s      |
| `pnpm build:site`      | pass                                             | 34 s     |
| `pnpm build:builder`   | pass                                             | 35 s     |
| `pnpm test:e2e`        | pass: 615 passed, 61 skipped, none flaky         | 12.9 min |

The fixes added or changed tests in 26 test files (unit and e2e).

## Findings

One merged list from the seven area reports in `docs/audit/` (builder, options, oss-deploy, phone-a11y, security, share-head, speed). Ids: SEC security, BLD builder, OPT options, A11Y phone and accessibility, SPD speed, SHR share and head files, OSS open source and deploy. Sorted by severity, then by id. Counts: 2 blocker, 5 high, 28 medium, 37 low. "Needs the author" marks a decision only the maintainer can make.

### Blocker

#### SEC-1 The maintainer's commit email and full name are on every commit (needs the author)

- Severity: blocker
- Status: needs the author (part 2)
- Where: commit metadata of nearly every commit on every branch; tagger line of tag `v0.1.0`.
- Proof: `meta-scan.cjs` counts 827 authors and 827 committers with a personal-mailbox address, not a noreply address.
- Fix: author decides: keep it, or publish a fresh repository with one squashed commit made with the GitHub noreply email, and turn on "Keep my email addresses private".
- Areas: security

#### SEC-2 Two commit messages match a private deny-list entry (needs the author)

- Severity: blocker
- Status: needs the author (part 2)
- Where: two commit messages (one on `main` and all branches, one on `studio-paper-rebuild`) match entry #3; a third matches entry #6, the repo's own public address, so it is fine. Commit ids are left out of this file on purpose.
- Proof: `meta-scan.cjs` reports "denylist #3" for both; no file content in any revision matches.
- Fix: do not rewrite history in this run; publish a fresh squashed repository, or the author takes the entry off the deny-list.
- Areas: security

### High

#### BLD-1 A replaced picture keeps asking for alt text, the draft stops saving, and a reload loses every edit since

- Severity: high
- Status: fixed, merge `7ac5aa3`, tests in that merge: `check.test.ts`, `store.test.ts`
- Where: `apps/builder/lib/store.ts:105-107`, `apps/builder/lib/check.ts` (`pruneAssets` runs only on Save to site, `app/api/site/route.ts:48`).
- Proof: `probe5.mjs`: upload picture A, then B into one field, describe only B, edit, reload: status "Not saved: fix the problems", edits gone.
- Fix: run the draft check on the config with unused uploads dropped; add a store test (upload A, then B, describe B, expect `saved`).
- Areas: builder

#### OPT-1 Printing the page gives mostly blank pages in every theme

- Severity: high
- Status: fixed, merge `ccbd618`, tests in that merge: `strings.test.ts`, `languages.spec.ts`, `site.spec.ts`
- Where: `packages/engine/src/print.css:65` loses to `packages/themes/src/classic/classic.css:212` (`[data-wait] { opacity: 0; }`).
- Proof: `printall.mjs`: pages with no text, classic 9 of 10, terminal 6 of 8, forge 10 of 12, paper 9 of 13, studio 9 of 14; fine after scrolling first.
- Fix: in `print.css` set `[data-wait] { opacity: 1 !important; transform: none !important; }` and extend the print e2e test to check the last heading in each theme.
- Areas: options

#### A11Y-1 Search button's accessible name does not contain its visible text (WCAG 2.5.3)

- Severity: high
- Status: fixed, merge `ccbd618`, tests in that merge: `strings.test.ts`, `languages.spec.ts`, `site.spec.ts`
- Where: `packages/themes/src/classic/command-menu.tsx:153` (`aria-label={t.openCommandMenu}`), used by every theme.
- Proof: axe `label-content-name-mismatch` (serious) on all 5 themes, light and dark; visible "Search... Ctrl K", name "Open command menu".
- Fix: start the name with the visible word, for example "Search (Ctrl K)", in every language.
- Areas: phone-a11y

#### SPD-1 Classic and Forge keep a phone's main thread busy, mostly from hero motion

- Severity: high
- Status: fixed in part, merge `e1ded4a`, tests in that merge: `flip-sentences.test.ts`, `globe.test.ts`; the rest is in "Left for later"
- Where: `packages/themes/src/classic/flip-sentences.tsx` with `flip-motion.tsx`; `classic.css:733-784` (`avatar-ring-spin`); Forge sparks (`forge-drift`).
- Proof: Playwright 4x CPU: long tasks 12.4 s (classic) and 9.8 s (forge) in 13 s; classic 1,449-1,874 ms busy per 5 s at rest, 329 ms with reduced motion; the single cause is not proven.
- Fix: flip line with opacity and transform only (or plain CSS, which drops framer-motion); pause the avatar ring off-screen; profile with each part removed in a build.
- Areas: speed (the flip line is also A11Y-5)

#### SPD-2 Every built-in scene downloads at once, even far below the fold, and each is large

- Severity: high
- Status: fixed in part, merge `fb4b268`, tests in that merge: `picture.test.ts`, `tier2.test.ts`; the rest is in "Left for later"
- Where: `packages/engine/src/builtins.tsx:226-238` (SVG `<image href>` has no lazy loading); `packages/engine/src/landscapes.ts`, `pixel-scenes.ts` (20 scenes, 1440x480 WebP, 144-315 KiB).
- Proof: 676 KiB of images at load on every theme (461 KiB on the blog post), 0 bytes more after scrolling; Lighthouse "est savings 548 KiB"; the 1440x480 file is drawn at 180x180 as an avatar. Mobile LCP 6.0-8.3 s gzipped.
- Fix: draw scenes outside the hero as `<img loading="lazy" decoding="async" width height>`; re-encode lower or add a ~720 px copy for cards and avatars.
- Areas: speed

### Medium

#### SEC-3 `compare/` (the author's real photo) is ignored only by a local exclude; a junk root file is not ignored

- Severity: medium
- Status: fixed, merge `4a3e9f0`, test `local-only.test.ts`; the junk file stays for the author to delete (part 2)
- Where: `.gitignore` (no `/compare/` line); ignored only by `.git/info/exclude:10`. Same for `.audit/` and `.taste-skill/`. The junk file named `]` plus odd bytes shows as `??`.
- Proof: `git check-ignore -v --no-index compare/x` gives `.git/info/exclude:10:compare/`; `grep compare .gitignore` gives nothing.
- Fix: add `/compare/` (and `.audit/`, `.taste-skill/`) to `.gitignore`; the author deletes the junk file.
- Areas: security, oss-deploy

#### SEC-4 Screenshot browser: a Web Worker can still open a WebSocket to local or LAN addresses

- Severity: medium
- Status: fixed, merge `4a3e9f0`, tests in that merge: `guard.test.ts`, `screenshot.test.ts`, `local-only.test.ts`
- Where: `apps/builder/lib/screenshot.ts:119` (`routeWebSocket` covers page frames only); SECURITY.md says "WebSockets are closed".
- Proof: `wsprobe/probe.cjs` printed `["ws /worker"]` against a local server with the same flags and routes.
- Fix: launch Chromium with a dead proxy (`--proxy-server=127.0.0.1:9`, `<-loopback>` in bypass), or delete `Worker` and `SharedWorker` in the init script; add a probe test.
- Areas: security

#### BLD-2 Error messages stay English in every other builder language

- Severity: medium
- Status: left for later (part 5)
- Where: `apps/builder/lib/image.ts:43,70`, `image-bytes.ts:7`, `app/api/assets/route.ts:21,24,34`, `app/api/site/route.ts:26-31`, `lib/export/folder.ts:113-190`, `lib/export/handler.ts:28-35,77,79`, `lib/ai/cli.ts:325`, `components/ai-connect.tsx:582`.
- Proof: on `de-DE`, a text file named `.png`, a big GIF, Load from site errors, "Claude is not connected" and the export refusal all show English; `de.ts:727` has `addKey` but the server text wins.
- Fix: send a code or the English source string from the server and look the words up in `lib/i18n/*.ts`, as `build-text.ts` does; show `t.addKey` before `current.message`.
- Areas: builder

#### BLD-3 Two tabs: the tab that saves last silently throws away the other tab's edits

- Severity: medium
- Status: left for later (part 5)
- Where: `apps/builder/lib/store.ts:104-133` (one `localStorage` draft, no `storage` listener).
- Proof: `b-edits.mjs`: tab 1 renames, tab 2 edits the headline, tab 1 reloads: the rename is gone, no notice.
- Fix: listen for `storage` on `pf-builder-config`, show "changed in another tab" with a load button, and pause autosave until the person picks.
- Areas: builder

#### BLD-4 Video upload: XMP location in a `uuid` box (and GPS tracks) survive the metadata blanking

- Severity: medium
- Status: fixed, merge `31f09a8`, tests in that merge: `video-file.test.ts`, `head.test.ts`, `routes.test.ts`
- Where: `apps/builder/lib/video-file.ts:12-14` (`PRIVATE_BOXES = udta, meta`).
- Proof: a test MP4 with a top-level XMP `uuid` box stored byte for byte with `GPS` and `48,51.4N` still inside; timed GPS tracks in `mdat` are never touched.
- Fix: also blank `uuid` boxes with the XMP UUID (root and `moov`), and say in AGENTS.md and SECURITY.md that a GPS track in the stream is not removed (or drop `meta`/`gpmd` tracks).
- Areas: builder

#### BLD-5 An upload lands in `apps/site/public/uploads` at once and stays there when unused and not saved

- Severity: medium
- Status: fixed in part, merge `b5508e9` (and `bd8ed82`), tests in that merge: `prune-uploads.test.mjs`; the rest is in "Left for later"
- Where: `apps/builder/app/api/assets/route.ts:27-37` writes on upload; only `PUT /api/site` (`route.ts:70-72`) deletes unused files.
- Proof: after upload runs with no Save, `public/uploads` held every tried picture and three videos; `docs/deploy-github-pages.md:7` says to push the repo and `build:site` copies `public/`.
- Fix: stage new uploads outside the published folder until Save, or prune unused hash-named files at builder start and before `build:site`.
- Areas: builder

#### BLD-6 The problem bar shows raw config paths for pictures

- Severity: medium
- Status: fixed, merge `d765666`, tests in that merge: `problems.test.ts`
- Where: `apps/builder/lib/problems.ts:44-47`.
- Proof: `assets.0756ef10d991a71c.alt: Add alt text or mark the image as decorative`; no field opens; a bad theme value gives no hint to open Design.
- Fix: name the picture by where it is used (`usedAt`, `lib/site-api.ts:13`) and make the item open that field.
- Areas: builder

#### OPT-2 A long word in a blog post widens the whole post on a phone, so text, cover and code are cut off

- Severity: medium
- Status: fixed, merge `ccbd618`, tests in that merge: `strings.test.ts`, `languages.spec.ts`, `site.spec.ts`
- Where: `packages/sections/src/blog/post-page.tsx:40` (`<PanelContent className="grid gap-4">`).
- Proof: `blog50` build, 320 px: `pre` and column 929-931 px wide in a 304 px frame; `main` clips so the right two thirds is lost.
- Fix: `grid-cols-[minmax(0,1fr)]` and `overflow-wrap: anywhere` on the post's text blocks.
- Areas: options

#### OPT-3 A section's own page does not show every item: some stay behind "Show more" and are missing without JavaScript

- Severity: medium
- Status: fixed, merge `b70d1cb`, tests in that merge: `cv-build.test.ts`, `own-page.test.ts`, `site.spec.ts`
- Where: `packages/sections/src/projects/view.tsx:104` (`main.slice(0, MAX)`), same in `experience/view.tsx` and `showcase/view.tsx`.
- Proof: `/portfolio/projects/` has 7 of 10 items in its HTML; `/experience/` 9 of 30; `/ai-demos/` 3 of 30; AGENTS.md says "every item". The home page also shows both "Show more" and "View all".
- Fix: on an own page (`only` set) draw the whole list; on the home page with `page: true` drop Show more and keep View all.
- Areas: options

#### A11Y-2 Project and prompt links: accessible name does not contain the visible text (2.5.3), Forge and Terminal

- Severity: medium
- Status: fixed, merge `5b6396d`, tests in that merge: `link-names.test.ts`
- Where: `packages/sections/src/themed/forge/projects-view.tsx:43`, `forge/open-source.tsx:34`, `forge/hero.tsx:170`; `themed/terminal/projects.tsx:85`, `terminal/open-source.tsx:29`, `terminal/services.tsx:23`; `packages/themes/src/terminal/shell.tsx:271`.
- Proof: axe `label-content-name-mismatch` on `.forge-ghost`, `.term-proj-link > a`, `.term-ps` (visible "Open site", name "Open Pulse Board (opens in a new tab)").
- Fix: put the visible text first in the name ("Open site: Pulse Board (opens in a new tab)").
- Areas: phone-a11y

#### A11Y-3 Target size below 24 px with no spacing (2.5.8): section page "Home" link and Terminal project links

- Severity: medium
- Status: fixed, merge `b6721e2`, tests in that merge: `phone-css.spec.ts`, `paper-hide.test.ts`
- Where: `packages/engine/src/page.tsx:429` (40x17 px at 390 wide); Terminal `.term-proj-link a` (269x18) and the open-source "docs" link (34x18).
- Proof: axe `target-size` (serious) on `/projects/` pages; own 24 px circle check flags Terminal at 320-768.
- Fix: `min-block-size: 1.5rem` with `inline-flex` and `align-items: center`.
- Areas: phone-a11y

#### A11Y-4 `look.textSize: 24` cuts text off at phone widths (1.4.4, 1.4.10)

- Severity: medium
- Status: fixed, merge `b6721e2`, tests in that merge: `phone-css.spec.ts`, `paper-hide.test.ts`
- Where: `<main class="max-w-[100vw]">` clips sideways; Classic client grid, Terminal readme and link column, Studio top bar.
- Proof: `layout-ts24.log` (field `clipped`): Terminal 390 link at 75..416 in a 13..377 box; Classic 320 client buttons and durations cut; Studio 320 email cut.
- Fix: `overflow-wrap: anywhere` on links and descriptions; Classic client grid `repeat(auto-fit, minmax(10rem, 1fr))`; `min-width: 0` on Terminal's text and link column.
- Areas: phone-a11y

#### A11Y-5 `look.motion: none` and reduced motion do not stop the Classic globe and the rotating headlines (2.2.2)

- Severity: medium
- Status: fixed, merge `e1ded4a`, tests in that merge: `flip-sentences.test.ts`, `globe.test.ts`
- Where: `packages/themes/src/classic/globe.tsx:57` (checks only `prefers-reduced-motion`); `packages/themes/src/classic/flip-sentences.tsx:32` (`setInterval`, no motion check, no pause), used by the Classic and Forge heroes.
- Proof: with `look.motion: none` the globe runs a 60 fps rAF loop and `#clients` changes 1.2 s apart; the headline turns through three lines for 12 s under reduced motion and motion none.
- Fix: stop the globe on `html[data-motion='none']`; show only the first headline (no interval) under reduced motion or motion none, optionally pause on hover and focus.
- Areas: phone-a11y, speed

#### A11Y-6 Forge phone dock hides the focused link (2.4.11)

- Severity: medium
- Status: fixed, merge `0aa2ad2`, tests in that merge: `forge-focus.spec.ts`
- Where: Forge fixed bottom dock on phones (`.forge-dock`, 776..836 px in an 844 px viewport) and `.forge-nav`.
- Proof: `lb.mjs`, `obsc.mjs`: 8 page-content stops covered (for example "Open Corner Shop" at 813..844).
- Fix: `scroll-padding-bottom` on `html` equal to the dock height plus a gap, and `scroll-padding-top` for the bar.
- Areas: phone-a11y

#### A11Y-7 Forge desktop: keyboard focus lands on nav links scrolled out of the top bar (2.4.7, 2.4.11)

- Severity: medium
- Status: fixed, merge `0aa2ad2`, tests in that merge: `forge-focus.spec.ts`
- Where: `a.forge-slot` strip in `packages/themes/src/forge/shell.tsx` at 1440 wide.
- Proof: `obsc.mjs`: 4 focused links outside the viewport ("In numbers" at -401 px, "Experience" -282, "Clients" -163, "Live sites" -76..25); no focus ring on screen.
- Fix: `scrollIntoView({ inline: 'nearest', block: 'nearest' })` on focus, or leave out links that do not fit (as Classic's `cut-links.ts`).
- Areas: phone-a11y

#### SPD-3 Classic's hero avatar stays invisible until JavaScript runs (LCP waits for hydration)

- Severity: medium
- Status: fixed, merge `c41a067`, tests in that merge: `pixel-avatar.test.ts`
- Where: `packages/themes/src/classic/pixel-avatar.tsx:429,434` (`<img>` at `opacity-0` until a `useEffect`).
- Proof: Lighthouse classic mobile LCP element render delay 7,227 ms; Fast 3G screenshot at 3 s shows an empty circle; never shows with JS off.
- Fix: render the `<img>` visible in server HTML and start the pixel intro only once hydrated.
- Areas: speed

#### SPD-4 Web fonts shift the layout on Terminal desktop (CLS 0.289 in the audit run) and the blog post (0.143)

- Severity: medium
- Status: left for later (part 5)
- Where: Terminal fonts (JetBrains Mono, Cascadia Code) and Classic's Inter; no `preload` and no `size-adjust` fallback.
- Proof: Lighthouse culprits `div.term-window`, `section#about`, `ul.grid`, cause "Web font loaded".
- Fix: preload the one or two above-the-fold files and add a fallback `@font-face` with `size-adjust` and `ascent-override`.
- Areas: speed

#### SPD-5 Render-blocking CSS, mostly unused on the page

- Severity: medium
- Status: left for later (part 5)
- Where: shared chunk (classic `3dfjxqzi9c2c4.css`, 102 KB), theme CSS (51-67 KB) and a 21 KB inline `<style>`.
- Proof: 97-147 KiB unused per Lighthouse; render-blocking 1,260-2,600 ms on mobile.
- Fix: lower priority: split the section kit's CSS by kind or inline only critical CSS.
- Areas: speed

#### SPD-6 About 270 KiB of gzipped JavaScript on every page, with framer-motion and two UI libraries on first view

- Severity: medium
- Status: left for later (part 5)
- Where: initial chunks on classic (React DOM and Next 70, router 48, app with Radix and Headless UI 61, framer-motion 40, Radix layer 24 KiB gzip); `flip-sentences.tsx:9`.
- Proof: 718-867 KiB JS raw per home page; Lighthouse unused-javascript 371-478 KiB and legacy-javascript 43 KiB.
- Fix: flip animation in CSS (drops framer-motion); use one of Radix and Headless UI; modern browserslist.
- Areas: speed

#### SHR-1 `og:url` is never written

- Severity: medium
- Status: fixed, merge `31f09a8`, tests in that merge: `video-file.test.ts`, `head.test.ts`, `routes.test.ts`
- Where: `apps/site/lib/metadata.ts` (`metadataFor`, `postMetadata`, `listMetadata`).
- Proof: no `og:url` on all 17 pages of the `media` build; canonical is correct.
- Fix: add `url` to `openGraph` (same as canonical) when `site.url` is set.
- Areas: share-head

#### SHR-2 Default site has no share image, and its icon is only an inline SVG

- Severity: medium
- Status: left for later (part 5)
- Where: `apps/site/lib/metadata.ts` (`share` null without `site.ogImage`), `defaultFavicon`, `apps/site/lib/site-files.ts`.
- Proof: all builds: no `og:image`, `twitter:card=summary`, `<link rel=icon href="data:image/svg+xml,...">`, no apple-touch-icon, `/favicon.ico` a plain 303-byte dot.
- Fix: tags are right without a file; decide whether first run or Score should push people to make a share image and favicon (the Site step does it in two clicks).
- Areas: share-head

#### SHR-3 A wrong or tiny share image is accepted without a warning

- Severity: medium
- Status: left for later (part 5)
- Where: `apps/builder/components/schema-form.tsx:117-120`, `apps/builder/lib/image.ts`, `image-crop.ts:9-12`, `lib/site-kit/warnings.ts`.
- Proof: code reading: a 300x200 or square picture still gives `summary_large_image`; no 1.91:1 crop option; warnings check title, description, url only.
- Fix: warn under 1200x630 (or 600x315) or far from 1.91:1; add a 1.91:1 crop; use `summary` under about 300 px wide.
- Areas: share-head

#### SHR-4 Share-image templates break on long single words, CJK text and the band photo

- Severity: medium
- Status: fixed, merge `802daec`, tests in that merge: `templates.test.ts`
- Where: `apps/builder/lib/site-kit/templates.ts` `wrap()` (lines 17-31) and the band, orbit, editorial, poster, split, centered, terminal draw functions.
- Proof: 8 templates x 6 cases rendered: a 40-letter one-word name overflows in 7 templates, Japanese overflows in all 8, an 18-character name runs into the band photo ring, Arabic stays left-aligned.
- Fix: break over-long words and CJK by estimated width, shrink the font to fit, narrow the band name when the photo is on; test a 40-letter word and a CJK string.
- Areas: share-head

#### SHR-5 apple-touch-icon is the favicon PNG copied as is (maintainer to decide)

- Severity: medium
- Status: left for later (part 5)
- Where: `apps/site/lib/file-route.ts`, `apps/site/lib/site-files.ts`, `apps/builder/components/schema-form.tsx:117`.
- Proof: `media` build: a 256x256 RGBA favicon gives a byte-identical 256x256 apple icon; small favicons stay small; transparent corners render black on iOS.
- Fix: resize and flatten to 180x180 on a solid background (in the builder on save, or at build time), or leave and document.
- Areas: share-head

#### OSS-1 Exported and repo workflows use old action majors

- Severity: medium
- Status: left for later (part 5)
- Where: `packages/export` (exported `.github/workflows/pages.yml` text), `.github/workflows/pages.yml`, `.github/workflows/ci.yml`.
- Proof: pinned SHAs are real tags (checkout v4.4.0, configure-pages v5, upload-pages-artifact v3.0.1, deploy-pages v4.0.5, setup-node v4.4.0, pnpm/action-setup v4.4.0); newest majors are 2 or more ahead and the v4 era runs on the retiring Node 20 runtime.
- Fix: bump the pinned SHAs in the export template and both workflows; upload-pages-artifact v4 and later skip dotfiles; check against a real run.
- Areas: oss-deploy

#### OSS-2 Screenshots of Paper and Studio are older than the rebuild

- Severity: medium
- Status: fixed, merge `89a7251`, no test (new pictures only)
- Where: `docs/images/screenshots/paper.png`, `docs/images/screenshots/studio.png` (shown in `README.md`).
- Proof: `studio.png` last changed 16 Nov, the Studio theme 25 Nov; it shows the old hero.
- Fix: retake paper.png and studio.png (and builder.png if its theme cards changed) from the final build with demo data.
- Areas: oss-deploy

#### OSS-3 CHANGELOG "Unreleased" does not list the Studio and Paper rebuild

- Severity: medium
- Status: fixed, merge `9cc0e5a`, tests in that merge: `docs.test.ts`
- Where: `CHANGELOG.md:11-19`.
- Proof: two lines only; commits `7120b6b` to `94ba49c` (rebuild, reference presets, share images) are missing.
- Fix: add one or two lines, or fold them into 0.1.0 if the first release is not cut.
- Areas: oss-deploy

#### OSS-4 Repo address is in the files, but the repo is not public yet (needs the author)

- Severity: medium
- Status: needs the author (part 2)
- Where: `.github/ISSUE_TEMPLATE/config.yml:5,8`, `SECURITY.md`, `CODE_OF_CONDUCT.md`, `docs/ROADMAP.md` "Before the first release".
- Proof: a `curl -I` on the project repo address gives 404 now; ROADMAP still lists private vulnerability reporting, CodeQL, a real Pages deploy, macOS and Linux start files, the `claude`/`codex` hand check.
- Fix: at publish time name the repo exactly as in `config.yml`, turn on Discussions and private vulnerability reporting, tick or remove the ROADMAP items.
- Areas: oss-deploy

### Low

#### SEC-5 Screenshot browser addresses are not pinned (DNS rebinding window, documented)

- Severity: low
- Status: left for later (part 5)
- Where: `apps/builder/lib/screenshot.ts:136,169`; `requestFilter` caches its verdict per host (`:45-52`).
- Proof: code reading; TLS stays verified (`:107`), so a rebound request fails without a valid certificate.
- Fix: the dead-proxy fix in SEC-4 plus a pinned lookup like `logo.ts`, or keep the documented limit.
- Areas: security

#### SEC-6 The site dev server (`pnpm dev`) listens on every network interface

- Severity: low
- Status: fixed, merge `4a3e9f0`, tests in that merge: `guard.test.ts`, `screenshot.test.ts`, `local-only.test.ts`
- Where: `apps/site/package.json:8` (`next dev --port 3100`, no `--hostname`).
- Proof: netstat showed `0.0.0.0:3301` and `[::]:3301` for the same command; the builder binds 127.0.0.1 only.
- Fix: add `--hostname 127.0.0.1`.
- Areas: security

#### SEC-7 GET routes skip the Origin check

- Severity: low
- Status: fixed, merge `9cc0e5a`, tests in that merge: `docs.test.ts`
- Where: `apps/builder/lib/guard.ts:11`; SECURITY.md says every route refuses other sites.
- Proof: code reading; the Host check works (foreign Host 403, cross-origin POST 403); all four GET handlers only read.
- Fix: refuse `Sec-Fetch-Site: cross-site` on GET, or reword SECURITY.md.
- Areas: security

#### SEC-8 Video upload: type checked only after the whole body is written; SECURITY.md says it has a size limit

- Severity: low
- Status: fixed, merge `9cc0e5a`, tests in that merge: `docs.test.ts`
- Where: `apps/builder/app/api/assets/route.ts:19-22`, `apps/builder/lib/video-file.ts:57-75`, SECURITY.md:46.
- Proof: code reading; no limit is intended (AGENTS.md "No size limit").
- Fix: check `ftyp` in the first chunk and fix the SECURITY.md line.
- Areas: security

#### SEC-9 DOCX CV reading has no time limit and trusts the declared size

- Severity: low
- Status: left for later (part 5)
- Where: `apps/builder/lib/cv/read.ts:151-152` (the 10 s deadline at `:10` covers PDF only).
- Proof: code reading; inflating runs synchronously over the whole entry.
- Fix: check compressed size and ratio, or inflate in a stream with a byte cap.
- Areas: security

#### SEC-10 Get logo: the 5 MB limit is per file, not per run

- Severity: low
- Status: fixed, merge `9cc0e5a`, tests in that merge: `docs.test.ts`
- Where: `apps/builder/lib/logo.ts:281,298,309-315`; SECURITY.md:47 says "5 MB in all".
- Proof: code reading; up to about 6 files of 5 MB in one run; time is bounded at 10 s.
- Fix: keep a running byte total, or reword the doc.
- Areas: security

#### SEC-11 No test checks that every route calls the guard

- Severity: low
- Status: fixed, merge `4a3e9f0`, tests in that merge: `guard.test.ts`, `screenshot.test.ts`, `local-only.test.ts`
- Where: `apps/builder/lib/guard.ts` (no `guard.test.ts`).
- Proof: today all 12 `route.ts` handlers start with `refuse(req)`.
- Fix: a test that globs `app/**/route.ts` and expects 403 for a foreign Host and Origin.
- Areas: security

#### SEC-12 Pages workflow gives `pages:write` and `id-token:write` to the build job

- Severity: low
- Status: left for later (part 5)
- Where: `.github/workflows/pages.yml:9-12` (workflow-level permissions; `persist-credentials` default in both workflows); same shape in `packages/export/src/site/index.ts:40` without an install step.
- Proof: the file; the `build` job runs `pnpm install` with those permissions.
- Fix: `contents: read` at the top, `pages: write` and `id-token: write` on `deploy` only, `persist-credentials: false` on checkout.
- Areas: security

#### SEC-13 No Content Security Policy on the built site

- Severity: low
- Status: left for later (part 5)
- Where: `apps/site/out/**/index.html`.
- Proof: classic page has 21 scripts (12 inline) and 397 `style=` attributes; no CSP meta; no injection found.
- Fix: optional after launch: meta CSP with `script-src 'self'` plus build-time hashes and `style-src 'self' 'unsafe-inline'`.
- Areas: security

#### SEC-14 A `javascript:` link in bio markdown passes validate and is silently dropped

- Severity: low
- Status: left for later (part 5)
- Where: `packages/sections/src/hero/rich.tsx` (`isSafeHref`), `pnpm validate`.
- Proof: `xss.probe.ts`: ACCEPTED; `[click](javascript:alert(1))` renders `click)` with no anchor.
- Fix: have `renderIssues` report an unsafe link in a rich text field.
- Areas: security

#### BLD-7 Some errors say what happened but not what to do

- Severity: low
- Status: left for later (part 5)
- Where: `lib/image.ts:43`, `lib/i18n/en.ts:223` (`notVideo`), `app/api/site/route.ts:26,31`, `lib/export/folder.ts`.
- Proof: "This file is not a picture the browser can read", "No saved config yet", "it is your home folder, or holds it." with no next step.
- Fix: add the step to each ("Use a PNG, JPG, WebP, GIF or SVG.", "Press Save to site first.", "Pick an empty folder outside it.").
- Areas: builder

#### BLD-8 A reload within 0.3 s of typing loses the last change

- Severity: low
- Status: fixed, merge `7ac5aa3`, tests in that merge: `check.test.ts`, `store.test.ts`
- Where: `apps/builder/lib/store.ts:16,150` (`SAVE_DELAY_MS = 300`, no flush on `pagehide`).
- Proof: `b-edits.mjs`: immediate reload keeps the old name; a 1 s wait keeps the new one.
- Fix: call `persist()` from a `pagehide` listener when a save is pending.
- Areas: builder

#### BLD-9 Score: "Stats: replace the sample text" opens the section heading, not a field

- Severity: low
- Status: fixed, merge `b70d1cb`, tests in that merge: `cv-build.test.ts`, `own-page.test.ts`, `site.spec.ts`
- Where: `apps/builder/lib/score/missing.ts:48,63`.
- Proof: `e-score.mjs`: 16 of 17 suggestions land on the right field; this one lands on the H2.
- Fix: point the path at `sections[i].content.items[0].label`.
- Areas: builder

#### BLD-10 Export while `PF_SITE_DIR` is set saves the draft first, then refuses; messages name `apps/site`

- Severity: low
- Status: left for later (part 5)
- Where: `apps/builder/components/export-dialog.tsx:98`, `lib/export/build.ts:72`; strings `exporter.saving`, `savesFirst`, `bar.siteFailed`.
- Proof: German dialog refuses but the scratch config mtime moved; text still says `apps/site`.
- Fix: have `GET /api/export` report `siteDirSet` so buttons are off first; use `{folder}` in the strings. Contributor-only setting.
- Areas: builder

#### BLD-11 The builder dev server once went into an endless reload loop (not reproduced)

- Severity: low
- Status: left for later (part 5)
- Where: `next dev` of `apps/builder` (Turbopack HMR), after an Export had built the site.
- Proof: a dev log of 945 `Compiled in 4ms` lines, 43 navigations in 8 s, twice in a row; four later starts were fine; cause not found.
- Fix: try to reproduce; check whether `apps/site/.next` or `out` are in the builder's watch set.
- Areas: builder

#### BLD-12 The export folder field takes a relative path, says "Folder saved." and then refuses it

- Severity: low
- Status: left for later (part 5)
- Where: `apps/builder/components/export-dialog.tsx:69-74`, `lib/settings.ts` (`exportDir`), `lib/export/folder.ts:112`.
- Proof: typing `export` shows "Folder saved." with a refusal that it is inside the repo; the home folder does the same. Nothing is written.
- Fix: refuse to save a relative or refused folder and keep the old one, or resolve from the repo root.
- Areas: builder

#### BLD-13 Cold first screen of `pnpm dev:builder` takes 22-28 s with a blank tab

- Severity: low
- Status: fixed, merge `9cc0e5a`, tests in that merge: `docs.test.ts`
- Where: `pnpm dev:builder`, first request.
- Proof: wizard after 28.3 s on first open, 4.9 s warm (builder); `curl` first `GET /` 22.0 s after "Ready in 3.9s" (oss-deploy); the start files wait up to 4 minutes.
- Fix: say in README and `docs/start-without-coding.md` that the first open can take up to a minute, or offer a `next build && next start` script.
- Areas: builder, oss-deploy

#### OPT-4 Studio's footer "none" still draws the whole footer

- Severity: low
- Status: fixed, merge `b6721e2`, tests in that merge: `phone-css.spec.ts`, `paper-hide.test.ts`
- Where: `packages/themes/src/studio/shell.tsx:185-211`; `none` not in `hide` at `studio/theme.ts:76`.
- Proof: `.st-foot` height 182 for both `line` and `none`; page diff 0.0001.
- Fix: draw no `.st-foot` for `none`, or add `footer: ['none']` to Studio's `hide`.
- Areas: options

#### OPT-5 Paper's avatar ring "dashed" draws nothing

- Severity: low
- Status: fixed, merge `b6721e2`, tests in that merge: `phone-css.spec.ts`, `paper-hide.test.ts`
- Where: Paper `.pf-avatar` (`overflow: hidden`) clips the `::after` ring at `inset: -4px`.
- Proof: `avshot.mjs`: dashed differs from none in 2 pixels; `dashed` not in Paper's `hide`.
- Fix: draw the ring inside the portrait or as an outline, or hide `dashed` for Paper.
- Areas: options

#### OPT-6 Paper's drop cap switch shows no change on the demo page

- Severity: low
- Status: left for later (part 5)
- Where: `packages/sections/src/themed/paper/kit.tsx:13` (first About paragraph of 120 visible characters or more).
- Proof: no `.pp-drop` on the demo; page diff 0.0000.
- Fix: a hint under the switch ("shows on a first paragraph of three lines or more").
- Areas: options

#### OPT-7 The 404 page's tab title does not say the page was not found, and its content sits flush on the column edge

- Severity: low
- Status: fixed, merge `b70d1cb`, tests in that merge: `cv-build.test.ts`, `own-page.test.ts`, `site.spec.ts`
- Where: `apps/site/app/global-not-found.tsx:12`, `apps/site/lib/not-found-body.tsx`.
- Proof: `/portfolio/nope/` title is the site title; h1 and Home button touch the left rail.
- Fix: title `Page not found · <site title>`; padding on `.pf-not-found`.
- Areas: options

#### OPT-8 Terminal's own dock needs a 1620 px screen, not the 80rem AGENTS.md states

- Severity: low
- Status: fixed, merge `9cc0e5a`, tests in that merge: `docs.test.ts`
- Where: `packages/themes/src/terminal/terminal.css:449` (`min-width: 101.25rem`); AGENTS.md "80rem and up".
- Proof: `dock: themed` draws no dock at 1280 px, one at 1700 px.
- Fix: say so in AGENTS.md and the builder hint.
- Areas: options

#### A11Y-8 `aria-label="at"` on a plain `<span>`

- Severity: low
- Status: fixed, merge `5b6396d`, tests in that merge: `link-names.test.ts`
- Where: `packages/sections/src/about/variants/classic.tsx:97`, `themed/forge/about.tsx:115`, `themed/paper/about.tsx:67`.
- Proof: axe `aria-prohibited-attr` (incomplete) on Classic, Forge, Paper.
- Fix: `<span aria-hidden="true">@</span><span className="sr-only">{at}</span>`.
- Areas: phone-a11y

#### A11Y-9 Studio phone top bar: the nav strip is 41 px wide at 320 and sits under the menu button

- Severity: low
- Status: fixed, merge `b6721e2`, tests in that merge: `phone-css.spec.ts`, `paper-hide.test.ts`
- Where: Studio `.st-nav ul` beside `.st-menu-button` (`packages/themes/src/studio/shell.tsx:138`).
- Proof: `hdr.mjs`: strip shows "In nu" at 320; at 390 "Live sites" is focused under the button.
- Fix: hide the strip below a minimum width; the sheet already lists every section.
- Areas: phone-a11y

#### A11Y-10 Classic phone menu button: no expanded state, name stays "Open Menu", Escape does not close it

- Severity: low
- Status: fixed, merge `ccbd618`, tests in that merge: `strings.test.ts`, `languages.spec.ts`, `site.spec.ts`
- Where: `packages/themes/src/classic/top-nav.tsx:65-73`.
- Proof: `menu.mjs`: `aria-expanded=null` after Enter; Escape does nothing.
- Fix: `aria-expanded`, `aria-controls`, close on Escape and return focus.
- Areas: phone-a11y

#### A11Y-11 Many tap targets are under the 44 x 44 goal on phones

- Severity: low
- Status: left for later (part 5)
- Where: every theme at 320-768 wide (390 wide, under 44 px: Classic 74, Terminal 48, Forge 50, Paper 51, Studio 30).
- Proof: `layout-<theme>-phone.json` field `small44`; 2.5.8 AA passes apart from A11Y-3.
- Fix: raise the light/dark switch, header buttons, socials and footer links to 44 px of hit area.
- Areas: phone-a11y

#### A11Y-12 Repeated link names that go to different places

- Severity: low
- Status: left for later (part 5)
- Where: "Acme Labs" and "Initech Studio" (About line vs company site), Studio "Northwind", "Home" (avatar and back link).
- Proof: `nm.json` field `dup`.
- Fix: name the back link "Back to home" and give the About links a different name.
- Areas: phone-a11y

#### SPD-7 Classic home HTML is 377 KB (70 KB gzipped)

- Severity: low
- Status: left for later (part 5)
- Where: classic `index.html` (terminal 298 KB, forge 237, paper 143, studio 171).
- Proof: the RSC flight payload is 157 KB of 386 KB; the activity SVG is 33 KB.
- Fix: optional: fewer client components in sections.
- Areas: speed

#### SPD-8 The LCP image has no `fetchpriority=high`, and the avatar img has no width and height

- Severity: low
- Status: fixed, merge `c41a067`, tests in that merge: `pixel-avatar.test.ts`
- Where: `pixel-avatar.tsx:419` (Classic) and the Terminal hero scene `<image>`.
- Proof: Lighthouse lcp-discovery-insight; `net-classic.json` width and height null; no layout shift today.
- Fix: add `fetchPriority="high"` after SPD-3.
- Areas: speed

#### SPD-9 Paper loads 10 font files (234 KiB)

- Severity: low
- Status: left for later (part 5)
- Where: Paper fonts (Newsreader 6 faces, Inter 4).
- Proof: `net-paper.json`; all faces are used.
- Fix: optional: drop one or two Newsreader weights or use a variable font.
- Areas: speed

#### SHR-6 Share image file types are not checked for hand-edited configs

- Severity: low
- Status: fixed, merge `31f09a8`, tests in that merge: `video-file.test.ts`, `head.test.ts`, `routes.test.ts`
- Where: `packages/schema/src/config.ts:583-584`, `apps/site/lib/metadata.ts` `file()`.
- Proof: `site.ogImage` or a post `cover` pointing at WebP, GIF, SVG or MP4 is emitted as `og:image` and passes `pnpm validate`.
- Fix: in `file()` skip the image unless it ends in .png or .jpg, and test it.
- Areas: share-head

#### SHR-7 Other optional tags missing

- Severity: low
- Status: left for later (part 5)
- Where: `apps/site/lib/metadata.ts`.
- Proof: no `og:site_name`, `og:locale`, `twitter:image:alt`, `og:image:type` or `twitter:site` on any page.
- Fix: add `og:site_name`, `og:locale` per language and `twitter:image:alt` if cheap.
- Areas: share-head

#### SHR-8 With a base path, `robots.txt` sits where crawlers do not read it

- Severity: low
- Status: fixed, merge `9cc0e5a`, tests in that merge: `docs.test.ts`
- Where: `apps/site/lib/site-files.ts` `sitemap()`, built `robots.txt`.
- Proof: `/portfolio/robots.txt` is ignored on GitHub Pages project sites, so the Sitemap line is not found.
- Fix: one line in `docs/deploy-github-pages.md` to submit the sitemap in Search Console.
- Areas: share-head

#### SHR-9 Post title reaches 64 characters in Spanish and the builder warning checks only `site.title`

- Severity: low
- Status: left for later (part 5)
- Where: `apps/site/lib/metadata.ts` `postMetadata`, `apps/builder/lib/site-kit/warnings.ts`.
- Proof: `<post> · <site title>` is 64 characters in the Spanish blog.
- Fix: warn on post titles too, or shorten the suffix.
- Areas: share-head

#### OSS-5 No `repository`, `homepage` or `bugs` in any `package.json`

- Severity: low
- Status: needs the author (part 2)
- Where: all 11 `package.json` files (private, MIT).
- Proof: a node loop prints `-` for both in every file.
- Fix: add them to the root `package.json` once the URL is final.
- Areas: oss-deploy

#### OSS-6 Windows start file shows "Something went wrong" after a normal stop

- Severity: low
- Status: left for later (part 5)
- Where: `start-windows.bat` (`call %PNPM% dev:builder`, then `if errorlevel 1 goto failed`).
- Proof: read only; Ctrl+C gives a non-zero exit code that reaches `:failed` and `pause`.
- Fix: show the error text only when the server failed within a few seconds, or word it "If this was not on purpose, ...".
- Areas: oss-deploy

#### OSS-7 The builder port is fixed at 3200

- Severity: low
- Status: not a problem (see Decisions)
- Where: `apps/builder/package.json` (`dev` and `start` use `--port 3200`).
- Proof: no way to choose a port with `pnpm dev:builder`; the start files check the port and say what to do; documented in `docs/start-without-coding.md`.
- Fix: none needed (a config change).
- Areas: oss-deploy

### Checked and fine

- security: pattern scan of 5690 text blobs on every branch and tag found no key, `.env`, settings file, real photo or private CV text; the builder binds to 127.0.0.1 and refuses foreign Hosts; builder routes, uploads, export and AI settings reviewed; XSS probes escaped or refused; `pnpm audit` clean; every action pinned to a full SHA.
- oss-deploy: LICENSE, `docs/assets.md` rows, community files, YAML and every `pnpm` script in the docs check out; fresh clone installs, builds and the Windows start file runs; export (site and README) works at root and under `/portfolio/` with no broken URLs; GitHub README cards are small with no scripts or outside links.
- builder: welcome wizard, Connect an AI screens, undo and redo, Load from site, preview speed (504-844 ms), no memory leak over 90 edits, photo uploads re-encoded to WebP with EXIF and GPS removed, GIF and CV limits, strange file names, export to new, repeated and refused folders.
- options: 540 section x layout x theme renders, every `look.style`, `decor`, `chrome` and `themeOptions` choice, all 9 hero games, translations, blog, section pages, contact form, CV link and 404 behave as documented apart from the findings.
- phone-a11y: no sideways scroll from 320 to 1920 in 5 themes (light, dark, toggled); no text below contrast in a pixel check; skip link, focus ring, no focus trap, dialogs and lightbox, names on buttons and images; reduced motion holds apart from A11Y-5; 200 percent zoom clean.
- speed: Accessibility, Best Practices and SEO score 100 on all 24 Lighthouse runs of the audit (and on the 72 later runs); games load only on Play; video loads nothing before Play; fonts use `font-display: swap`; no third-party requests; all themes are readable at 3 s on Fast 3G; the page renders without JavaScript.
- share-head: canonical, hreflang, `lang`, `dir`, `favicon.ico`, manifest, sitemap, `robots.txt`, JSON-LD, 404 head, and post and list tags are correct; `og:image` sizes match the files.

### Not checked

- Firefox: the installed Playwright Firefox would not start (`spawn UNKNOWN`), so no run used Gecko.
- WebKit: ran only at 390 and 1440 on an older build (`webkit-2359`, Playwright expects 2388); smoke only.
- macOS and Linux start files: read only, never run on those systems.
- Get logo and Get screenshot: not tested against a real outside site (a unit test now takes a picture through the dead proxy); the worker WebSocket gap came from a standalone probe.
- The `claude` and `codex` sandbox flags, AI prompt fencing and reply checks, README card XML escaping, the AI SVG allow-list and the Translate rules.
- A real Pages deploy and the profile README cards on GitHub; actionlint was not installed. (A real CI run passed later, on 2026-11-27; see part 2.)
- Builder: the `Download zip` and `GitHub README` buttons, Safari and Firefox.
- Per-key effect in the hero games (e2e only checks that keys are pressed); blog post and 404 pages in the Classic build only.
- Build-time: only the demo (Classic) was built under the sub-path; a favicon with its own file, a full site build with hostile values, two generated blobs over 3 MB and the e2e snapshot PNGs were not scanned or viewed.
- Share platforms: Facebook, LinkedIn, X, Slack, Discord and WhatsApp rules came from the auditor's knowledge, not re-checked online.
- Contrast was measured from pixels, since axe could not judge most text; text over pictures was skipped.
- The audit's Lighthouse numbers are single runs on a loaded machine (part 6 uses a later, quieter same-hour pair); the empty long task in TBT looks like a headless artefact.
