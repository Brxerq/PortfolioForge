# Audit 1.8 Open source readiness and 1.9 Deploy

Tested on a fresh clone of `run/final-audit` (94ba49c) in `SCRATCH/clone`. Node 22.23.2, pnpm 12.5.1, Windows 11.
No blockers found. 0 high, 4 medium, 6 low.

## Findings

### Exported and repo workflows use old action majors

- Severity: medium
- Where: `packages/export` (the text of the exported `.github/workflows/pages.yml`), `.github/workflows/pages.yml`, `.github/workflows/ci.yml`
- Proof: `git ls-remote --tags` shows every pinned SHA is a real tag (checkout v4.4.0, configure-pages v5.0.0, upload-pages-artifact v3.0.1, deploy-pages v4.0.5, setup-node v4.4.0, pnpm/action-setup v4.4.0). Newest majors today: checkout v7, configure-pages v6, upload-pages-artifact v5, deploy-pages v5, setup-node v7, pnpm/action-setup v6. The v4-era actions run on the Node 20 runtime, which GitHub is retiring.
- Who it hurts: a person who deploys the export (warnings now, a possible failure later); the repo's own CI.
- Suggested fix: bump the pinned SHAs in the export template and in both repo workflows. Note upload-pages-artifact v4 and later skip dotfiles by default (the export has none that matter; `.nojekyll` is not needed with Actions deploys). Check the workflow against a real run: no actionlint here.

### Screenshots of Paper and Studio are older than the rebuild

- Severity: medium
- Where: `docs/images/screenshots/paper.png`, `docs/images/screenshots/studio.png` (shown in `README.md`)
- Proof: `git log -1 -- docs/images/screenshots/studio.png` is 2eb9415, 16 Nov. `git log -1 -- packages/themes/src/studio` is 94ba49c, 25 Nov. `studio.png` shows the old hero (a nav of nine numbered tiles at the bottom). The screenshots are demo-only (Hassaan, example.com): checked builder.png and studio.png by eye; not every one.
- Who it hurts: a visitor to the repo, who sees a look that no longer matches the theme.
- Suggested fix: retake paper.png and studio.png (and builder.png if its theme cards changed) from the final build with the demo data.

### CHANGELOG "Unreleased" does not list the Studio and Paper rebuild

- Severity: medium
- Where: `CHANGELOG.md` lines 11-19
- Proof: Unreleased has two lines (logos; Studio game). Since 0.1.0 (23 Nov) the log has the Studio and Paper rebuild, reference presets and share images (commits 7120b6b to 94ba49c). CONTRIBUTING says to add a line for any change a user would notice.
- Who it hurts: a person upgrading; a contributor reading history.
- Suggested fix: add one or two lines under Added/Changed. Or fold them into the 0.1.0 entry if the first release is not cut yet.

### Repo address is in the files, but the repo is not public yet

- Severity: medium (needs the author)
- Where: `.github/ISSUE_TEMPLATE/config.yml:5,8` (the repo address with `/discussions` and `/security/advisories/new`); `SECURITY.md`; `CODE_OF_CONDUCT.md`; `docs/ROADMAP.md` "Before the first release"
- Proof: a `curl -I` on the project repo address returns 404 now (not public, or the name differs). ROADMAP lists as still open: private vulnerability reporting, CodeQL, "A real deploy to GitHub Pages from an export", the macOS and Linux start files, the `claude`/`codex` hand check.
- Who it hurts: a stranger who clicks "Report a vulnerability" or "Question" and gets a 404 if the settings are not turned on.
- Suggested fix: at publish time, make sure the repo is named exactly as in config.yml, Discussions is on, private vulnerability reporting is on. Tick or remove the ROADMAP "Before the first release" items.

### No `repository`, `homepage` or `bugs` in any package.json

- Severity: low
- Where: all 11 `package.json` files (all `private: true`, all `"license": "MIT"`)
- Proof: a node loop over `git ls-files '*package.json'` printed `-` for repository and homepage in every file.
- Who it hurts: tooling and people who look up the project from a package. Nothing is published, so there is no user impact.
- Suggested fix: add `repository`, `homepage`, `bugs` to the root `package.json` once the final URL is known. Not required while the packages are private.

### `.gitignore` does not cover `compare/` or the junk root file

- Severity: low
- Where: `.gitignore`
- Proof: no `compare` line. `git status` shows `?? "]..."` untracked in the main checkout. The shared rules say never commit either (`compare/` holds a real photo).
- Who it hurts: the author, with an accidental `git add .`.
- Suggested fix: add `/compare/` to `.gitignore`. The odd-named file is better deleted by the author than ignored.

### Windows start file shows "Something went wrong" after a normal stop

- Severity: low
- Where: `start-windows.bat` (the `call %PNPM% dev:builder` then `if errorlevel 1 goto failed` lines)
- Proof: read only. Closing the dev server with Ctrl+C gives a non-zero exit code, which goes to the `:failed` message and `pause`. Not run to the end: the batch file was started and stopped by killing it.
- Who it hurts: a person without coding experience who stops the builder normally and sees an error message.
- Suggested fix: low priority. Only show the error text when the server failed in under a few seconds, or word the message "If this was not on purpose, ...".

### A cold first request to the builder takes about 22 s

- Severity: low
- Where: `pnpm dev:builder`, first `GET /`
- Proof: `curl -w %{time_total} http://127.0.0.1:3300/` returned 200 in 22.0 s after "Ready in 3.9s". Warm requests took 0.1 to 0.3 s. Through `start-windows.bat` the page was up in under 45 s total.
- Who it hurts: a first-time person who sees a blank tab for about 20 s. The start files wait up to 4 minutes (120 tries x 2 s) before opening the tab, so they cope.
- Suggested fix: none needed; maybe say "the first page can take half a minute" in the README Quick start.

### The builder port is fixed at 3200

- Severity: low
- Where: `apps/builder/package.json` (`dev`, `start` use `--port 3200`)
- Proof: no way to choose a port with `pnpm dev:builder`. I ran `next dev --port 3300` directly. The start scripts check the port first and say what to do.
- Who it hurts: a person with another tool on 3200 who runs `pnpm dev:builder` and gets a Next error (the start files handle it).
- Suggested fix: none (changing the script is a config change). Documented in `docs/start-without-coding.md`.

### A test-only AI provider is compiled into the builder

- Severity: low (informational)
- Where: `apps/builder/lib/ai/providers/index.ts:16` (`PF_AI_FAKE=1` adds a fake provider), `fake.ts`
- Proof: `git grep PF_AI_FAKE`. It is off unless the env var is set; no network or file access beyond a reply file named by `PF_AI_FAKE_REPLY`.
- Who it hurts: nobody in normal use.
- Suggested fix: leave. Tests use it.

### Nothing else left in shipped code

- Severity: low (informational)
- Where: whole repo
- Proof: `git grep -nE '\b(TODO|FIXME|XXX|HACK)\b'` finds only one base64 string. `console.log` appears only in CLI scripts (`scripts/*.mjs`, `*.vitest.ts`) that print results. No `debugger`. No commented-out code blocks found by a regex for commented `const/let/import/if/for/return`.
- Who it hurts: no one.
- Suggested fix: none.

## Checked and fine

- LICENSE is MIT, named in README ("Licence" section) and `"license": "MIT"` in all 11 package.json.
- `docs/assets.md`: every tracked font, image, PDF and docx (`git ls-files`) has a row: 9 `@fontsource` families (all imports match the table), Geist and Geist Pixel (with `OFL.txt` beside them), logos, screenshots, CV files, e2e snapshots. Licences allow redistribution (OFL-1.1, MIT, the AI-artwork note).
- `CONTRIBUTING.md`, `SECURITY.md` (private report form), `CODE_OF_CONDUCT.md` (a private report route), `CHANGELOG.md` (Keep a Changelog), bug and feature issue forms, PR template, dependabot config: all present. All YAML files parse (python yaml).
- Every `pnpm <script>` in README, AGENTS, CONTRIBUTING, SECURITY, docs and the PR template exists in the root `package.json` (script `test:e2e` included). Not all were run: `test:e2e` is reserved for the lead.
- Fresh clone: `pnpm install` 46 s, no errors. `pnpm dev:builder` serves 200 (run as `next dev --port 3300`; stopped after). `pnpm build:site` succeeded in 60 s (`apps/site/out`).
- `start-windows.bat` run in the clone: it skipped install (node_modules was there), started `next dev` on 3200, opened a browser tab (it used `Start-Process`), the page, `/api/site` and `/preview` returned 200. Stopped after. `start-mac.command` and `start-linux.sh` read only: same logic as the bat (Node check, port 3200 check, pnpm via corepack/npm/npx, first-run install, wait loop, open/xdg-open). The sh files use LF, the bat uses CRLF (`git archive` keeps CRLF: 67 CR in 67 lines). Not run on macOS or Linux.
- Markdown links: 15 tracked `.md` files, 31 links, 0 missing files, 0 missing anchors (`SCRATCH/tools/mdcheck.mjs`). Links like `../../issues/new/choose` are GitHub-relative and were not resolved. 3 outside links (keepachangelog, semver, contributor-covenant) answer 200 to HEAD.
- Screenshots in the README show the demo only (Hassaan, example.com).

## 1.9 Deploy

### Export, as the builder does it

- `POST /api/export {"what":"site"}` on the clone's builder (origin header set, `PF_EXPORT_DIR` an empty scratch folder): 144 files, 1 min 22 s (root) and 145 files, 1 min 7 s (with `site.url` set to `https://example.com/portfolio/`, which `pnpm validate` accepts, trailing slash included). `{"what":"readme"}`: 13 files. Output 6.4 MB. The export has its own link check (`check-build.ts`), and it passed.
- Output has `.github/workflows/pages.yml`, `.nojekyll`, `.gitattributes`, `.gitignore`, `DEPLOY.md`, `README.md`, `.portfolioforge-export`, `sitemap.xml` (only with `site.url`), `robots.txt`, `404.html`, `favicon.ico`, `site.webmanifest`, `scenes/`, `uploads/hassaan-cv.pdf`.
- `docs/deploy-github-pages.md` and the exported `DEPLOY.md` agree with each other and with the workflows (Settings, Pages, Source = GitHub Actions; Run workflow; the configure-pages failure hint; sub-path and user-site addresses). The doc follows the repo's own workflow; DEPLOY.md follows the export's. I did not push, so a real run was not done (ROADMAP lists it as open).
- Exported `pages.yml`: valid YAML; permissions are minimal (`contents: read`, `pages: write`, `id-token: write`); the `tar` step leaves out `.git`, `.github`, `DEPLOY.md`, `README.md`, `.portfolioforge-export`, `.gitattributes`, `.gitignore`, `github-profile`. No actionlint is installed, so it was not linted beyond YAML parsing. The version issue is the first finding above.
- DEPLOY.md warns that the web upload takes 100 files at a time (the export has 145) and gives a way to paste the workflow.

### Sub-path `/portfolio/` and root

- Built HTML (7 pages) scanned for every `href`, `src`, `srcset`, `content` and asset string in the data (`SCRATCH/tools/linkcheck.mjs`): under `/portfolio` 369 URLs, none outside the base path, all resolve to a file (the only `/` is Next's `<link rel="preconnect" href="/">`, which the export's check also ignores). At root: 365 URLs, 0 bad.
- Served in Chromium (Playwright from the repo): `/portfolio/`, `/portfolio/blog/`, `/portfolio/blog/small-pages/` return 200, no failed request, no console error, no broken image, fonts load. `/portfolio/nope/` returns the 404 page with its styles and a link to `/portfolio/`. At root `/` and `/blog/`: the same, clean.
- Fonts (`woff2`), scenes (`/portfolio/scenes/*.webp`), CV (`/portfolio/uploads/hassaan-cv.pdf`), manifest (`/portfolio/site.webmanifest`), canonical, sitemap and `robots.txt` (a `Sitemap:` line with the full address) all use the base path. The demo favicon is a `data:` URL, so a favicon with its own file was not tested here. Only the demo (Classic theme) was built; other themes, translations and a custom domain with a file favicon are covered by other auditors' variants and by the export's own check.
- Custom domain: `site.url` without a path gives a root build (`basePathOf` returns ''), tested through the same code path as the root export; no CNAME file is written, which is right for the Actions deploy (the domain is set in Settings, Pages).

### GitHub profile README export (`github-profile/`)

- 6 cards, each with a `-light.svg` and a `-dark.svg` (12 files). Biggest is 5.3 KB (limit 300 KB).
- No `<script>` in any card. No `href`, `xlink:href`, `url()` or `@import`; the only `http` text is the `xmlns` namespace. So no outside links in the cards.
- `README.md` uses `<picture>` with `prefers-color-scheme: dark` for each card and a light fallback `img`; each has alt text.
- Not checked on GitHub itself (ROADMAP lists it as open).
- The demo has no hero scene or game, so the animated header card (the larger one) was not measured here (header is 1.2 KB). The 300 KB check for scene or game headers is in `packages/export/src/readme/readme.test.ts`.

## Summary (10 lines)

1. No blockers, no high. 4 medium, 6 low. The fresh-clone flow works: install 46 s, builder up (3300 used), `build:site` 60 s, Windows start file runs.
2. Export (site and readme) works through the real route. Sub-path and root output have no broken or missing-base URLs; served pages load clean in Chromium.
3. Top 1 (medium): exported and repo workflows pin old action majors (checkout v4 vs v7, upload-pages-artifact v3 vs v5, and so on); SHAs are valid but on the Node 20 runtime.
4. Top 2 (medium): `docs/images/screenshots/paper.png` and `studio.png` date from 16 Nov, before the 25 Nov rebuild; studio.png shows the old hero.
5. Top 3 (medium): CHANGELOG "Unreleased" leaves out the Studio and Paper rebuild.
6. Medium (needs the author): the project repo address returns 404 now; issue-form contact links and the SECURITY report route need the repo public with Discussions and private reporting on; ROADMAP "Before the first release" is still open.
7. Low: no repository/homepage/bugs in package.json; `compare/` and the junk root file are not in `.gitignore`; the bat file reports an error on a normal Ctrl+C; cold first request 22 s.
8. Docs and licences are in order: all assets listed, all scripts exist, 0 broken Markdown links, YAML valid, cards under 6 KB with no scripts or outside links.
9. Not verified: macOS and Linux start files (read only), a real GitHub Actions run, cards rendered on GitHub, non-demo themes under the sub-path, actionlint (not installed).
10. Nothing was pushed. Test files stay in the scratchpad. The builder (3300) and the static servers (3411, 3412) are stopped; the clone's config edit was reverted.
