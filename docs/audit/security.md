# Audit 1.7: security and privacy

Auditor: security. Worktree `run/final-audit` at `94ba49c`. Read-only: no repo file was changed. Scratch scripts are in `SCRATCH/security/`.

This report names patterns, commits and paths only. It holds no secret value, private email or real name.

## Needs the author

### The maintainer's commit email is on every commit

- Severity: blocker (Needs the author)
- Where: commit metadata (author and committer) of 827 of the 828 commits reachable from any ref. That covers every local branch, including `main` and `studio-paper-rebuild`. The one other commit is dependabot's. The tagger line of the annotated tag `v0.1.0` carries the same identity; its tag object matches deny-list #1 and #2. `checkpoint/pre-public-audit` is a lightweight tag, with no tagger.
- Proof: `node SCRATCH/security/meta-scan.cjs <repo>` gives `author id1 (real-looking email): 827` and `committer id1: 827`. A domain check classifies id1 as a personal mailbox provider, not a `users.noreply.github.com` address. The author name on those commits is the maintainer's full name, which is on the private deny-list. It is also meant to be in `LICENSE`.
- Who it hurts: the maintainer. Once the repo is public, anyone can read the email with `git log`.
- Suggested fix: the author decides. Either keep it (it is their own identity, and GitHub shows it on every public commit), or publish a fresh repository. The fresh one would have a squashed first commit made with the GitHub noreply email (`git config user.email <id>+<user>@users.noreply.github.com`). Also turn on "Keep my email addresses private" in GitHub.

### Two commit messages match a deny-listed private entry (#3)

- Severity: blocker (Needs the author)
- Where: the messages of commit `02d9357` and commit `72d305b`. Both match deny-list entry #3 and the same domain-like token. This fits the lead's note that one commit message names a real personal domain.
  - `02d9357` is on every branch: `main`, `studio-paper-rebuild`, `Development`, `audit-fixes`, `pre-public-fixes`, `real-data-test-2`, all `run/final-audit*` and all `worktree-agent-*` branches. On origin it is on `origin/main`, `origin/studio-paper-rebuild` and the others.
  - `72d305b` is on `studio-paper-rebuild`, `run/final-audit*` and `origin/studio-paper-rebuild` only.
- Proof: `meta-scan.cjs` output lines `72d305b message: denylist #3` and `02d9357 message: denylist #3`. No file content in any revision matches entry #3; the blob scan below found it in messages only.
- Who it hurts: the maintainer. The deny-list marks the entry as private.
- Other message hits were checked and are harmless:
  - `d97aab8` matches deny-list #6, the repo's own GitHub address, which is public by design.
  - The domain-like token in `637d011` is a `github.*` address.
  - The email in `a695b91` is dependabot's, and that commit is only on `origin/dependabot/...`.
- Suggested fix: do not rewrite history in this run. Publishing `main` or `studio-paper-rebuild` with its history publishes these messages. Publish a fresh repository (one squashed commit) instead. Or, if the author decides the domain is fine to show, take it off the deny-list. The origin repo is still private (`gh repo view` gives `"isPrivate": true`), so nothing has leaked yet.

## Findings

### compare/ (the author's real photo) is ignored only by a local exclude, not by .gitignore

- Severity: medium
- Where: `.gitignore` has no `compare/` line. It is ignored only by `.git/info/exclude:10`, which is not committed. The same holds for `.audit/` and `.taste-skill/`.
- Proof: `git check-ignore -v --no-index compare/x` gives `.git/info/exclude:10:compare/`. `grep compare .gitignore` gives nothing.
- Who it hurts: the maintainer. In a new clone or worktree on another computer, or after `.git` is re-created, `git add -A` would stage the real photo. The junk file named `]` plus odd bytes is not ignored at all: `git status` shows it as `??`.
- Suggested fix: add `/compare/` to `.gitignore`. Delete the `]` file by hand. It is untracked junk, so deleting it needs the author.

### Screenshot browser: a Web Worker can still open a WebSocket to local or LAN addresses

- Severity: medium
- Where: `apps/builder/lib/screenshot.ts:119`. `ctx.routeWebSocket` patches `WebSocket` in page frames only, not in dedicated or shared workers. SECURITY.md says "WebSockets are closed".
- Proof (reproduced by this auditor): `node SCRATCH/wsprobe/probe.cjs <worktree>/node_modules/.pnpm/playwright@1.65.0/node_modules/playwright` printed `["ws /worker"]`. The code at `screenshot.ts:118-123` deletes only the RTC and WebTransport objects on `window`. The probe launched Chromium with the same flags, `routeWebSocket(/.*/, close)` and `route('**/*', abort)`. A local server then saw only `ws /worker`. The page's own WebSocket and both fetches were blocked. HTTP from workers is covered by `context.route`.
- Who it hurts: a person building a site who runs "Get screenshot" on a hostile or hijacked link. That page can talk to WebSocket services on 127.0.0.1 or the LAN, such as dev servers or debug ports.
- Suggested fix: launch Chromium with a dead proxy (`--proxy-server=127.0.0.1:9`, with `<-loopback>` in the bypass list) so only `route.fetch` traffic works. The smaller fix is to delete `Worker` and `SharedWorker` in the existing init script. Add a probe test.

### Screenshot browser: addresses are not pinned (DNS rebinding window)

- Severity: low (documented in SECURITY.md)
- Where: `apps/builder/lib/screenshot.ts:136` (`route.fetch`) and `:169` (`page.request.fetch`) look the name up again after the check. `requestFilter` caches its verdict per host for the whole run (`:45-52`), so the window is wider than one request.
- Proof: code reading (sub-review). TLS stays verified (`ignoreHTTPSErrors: false`, `:107`), so a rebound request fails unless the private host has a valid certificate for that name.
- Who it hurts: a person building a site who runs "Get screenshot" on a hostile link.
- Suggested fix: the dead-proxy fix above, plus a pinned lookup for `route.fetch` like the one in `logo.ts`. Otherwise keep the documented limit.

### The site dev server (`pnpm dev`) listens on every network interface

- Severity: low
- Where: `apps/site/package.json:8`, where `next dev --port 3100` has no `--hostname`.
- Proof: the same command on port 3301 showed `0.0.0.0:3301 LISTENING` and `[::]:3301 LISTENING` in netstat. It was stopped afterwards. The builder listens on 127.0.0.1 only.
- Who it hurts: a person building a site on a shared network. While `pnpm dev` runs, other computers on the network can open their draft page, including a phone number they have not yet chosen to publish. On Windows it can also bring up a firewall prompt.
- Suggested fix: add `--hostname 127.0.0.1` to the site's `dev` script.

### GET routes skip the Origin check

- Severity: low
- Where: `apps/builder/lib/guard.ts:11`. GET and HEAD return before the Origin check, while SECURITY.md says "every builder route refuses requests from other sites".
- Proof: from code reading. The Host check still works: a live probe on 127.0.0.1:3300 gave `foreign-host 403`. A cross-origin POST gave `403`. All four GET handlers (`api/settings`, `api/site`, `api/export`, `uploads/[name]`) only read, and without CORS another site cannot read the reply.
- Who it hurts: no one today. It is a doc mismatch and a trap for a future GET that changes state.
- Suggested fix: refuse `Sec-Fetch-Site: cross-site` on GET too, or reword SECURITY.md.

### Video upload: no size limit, and the type is checked only after the whole body is written

- Severity: low
- Where: `apps/builder/app/api/assets/route.ts:19-22` and `apps/builder/lib/video-file.ts:57-75`.
- Proof: from code reading (sub-review). A `video/mp4` body is streamed to disk in full and only then checked for `ftyp`. The missing limit is intended (AGENTS.md says "No size limit"), but SECURITY.md:46 says "has a size limit".
- Who it hurts: only a same-origin caller, which is the person themselves (their own disk).
- Suggested fix: check `ftyp` in the first chunk, and say in SECURITY.md that videos have no limit.

### DOCX CV reading has no time limit, and its size check trusts the size the zip declares

- Severity: low
- Where: `apps/builder/lib/cv/read.ts:151-152`. The 10 s deadline at `read.ts:10` covers PDF only.
- Proof: from code reading (sub-review). Memory is capped by fflate's fixed output buffer, but inflating runs synchronously over the whole entry.
- Who it hurts: the person themselves, with a crafted file (local event loop stall).
- Suggested fix: also check the compressed size and its ratio, or inflate in a stream with a byte cap.

### Get logo: the 5 MB limit is per file, not per run

- Severity: low
- Where: `apps/builder/lib/logo.ts:281,298,309-315`. SECURITY.md:47 says "10 s and 5 MB in all".
- Proof: from code reading. One run can fetch up to about 6 files of 5 MB each. Time is bounded at 10 s in all.
- Who it hurts: no one in practice. It is a doc mismatch.
- Suggested fix: keep a running byte total, or reword the doc.

### No test checks that every route calls the guard

- Severity: low
- Where: `apps/builder/lib/guard.ts` has no test.
- Proof: there is no `guard.test.ts`. Today every handler in the 12 `route.ts` files starts with `refuse(req)` (sub-review).
- Who it hurts: contributors. A new route without the guard would pass CI.
- Suggested fix: add a test that globs `app/**/route.ts` and expects 403 for a foreign Host and a foreign Origin.

### Pages workflow gives pages:write and id-token:write to the build job

- Severity: low
- Where: `.github/workflows/pages.yml:9-12`. The permissions are set at workflow level, so the `build` job runs `pnpm install` (third-party install scripts) with an OIDC token and Pages write. `actions/checkout` also keeps its default `persist-credentials: true` in both workflows.
- Proof: the file. There are no job-level `permissions:`.
- Who it hurts: the maintainer and site owners (the exported `pages.yml` in `packages/export/src/site/index.ts:40` has the same shape, but runs no install). The risk is a compromised dependency.
- Suggested fix: set `contents: read` at the top. Give `pages: write` and `id-token: write` only to the `deploy` job. Add `persist-credentials: false` to checkout.

### No Content Security Policy on the built site

- Severity: low
- Where: `apps/site/out/**/index.html`, which has no `<meta http-equiv="Content-Security-Policy">`.
- Proof: the built `classic/portfolio/index.html` has 21 scripts, 12 of them inline (Next flight data), and 397 `style=` attributes. The built `studio` page has 18 scripts, 9 inline, and 45 `style=` attributes. Neither has a CSP meta.
- Who it hurts: visitors, as defence in depth only. No injection was found (see the checks below).
- Suggested fix: GitHub Pages cannot set headers. A meta CSP is possible: `script-src 'self'` plus build-time sha256 hashes of the inline scripts, and `style-src 'self' 'unsafe-inline'` (because of the style attributes). `frame-ancestors` does not work in a meta tag. This is optional after launch.

### A javascript: link in bio markdown passes validate and is silently dropped

- Severity: low
- Where: `packages/sections/src/hero/rich.tsx` (`isSafeHref`) and `pnpm validate`.
- Proof: `SCRATCH/security/vt/xss.probe.ts` gives `bio markdown javascript: link  ACCEPTED`. The render of `[click](javascript:alert(1))` is `click)`: no anchor, and the text is mangled. It is safe, but the person gets no warning.
- Who it hurts: a person building a site, who sees odd text instead of a validation error.
- Suggested fix: have `renderIssues` report an unsafe link in a rich text field.

## Checked and fine

- **History pattern scan** (not a guarantee that it is clean): `SCRATCH/security/history-scan.mjs` read all 5690 text blobs (under 3 MB) reachable from every branch and tag.
  - `sk-` / `sk-ant-` matches are in test files only, and all are placeholders (the same ones `tests/unit/no-secrets.test.ts` allows).
  - `-----BEGIN` is in `apps/builder/lib/fixtures/logo-test.{crt,key}` only, an invented localhost test pair listed in `.github/secret_scanning.yml`.
  - There are no `AIza`, `ghp_`, `github_pat_`, `AKIA`, `xox` or user-profile path matches.
  - The `/home/<user>/` matches use the demo name.
  - The email-like matches are URL userinfo or test placeholders.
  - Deny-list matches in content: only `LICENSE` (#1, #2, intended) and `.github/ISSUE_TEMPLATE/config.yml` (#6, the repo address, intended).
  - No file ever committed is named `.env*`, `.portfolioforge.local.json`, `.private-denylist.txt` or `*_PROMPT.md`, and none is under `compare/`.
  - The media in history are `docs/` logos and screenshots and the e2e game snapshots only. `apps/site/public/uploads` never held a photo. Every historic version of `docs/screenshots/*.png` (one each) was saved to `SCRATCH/security/imgs/` and viewed. All of them show only the demo person: the pixel avatar, `Hassaan`, `hassaan@example.com` and Acme Labs.
  - The three blobs over 3 MB are generated data (`landscapes.ts`, `games-data.ts`).
  - The demo config's `profile.name` is the demo name in all 35 historic versions, with no non-demo emails.
  - The text of every historic PDF and DOCX version (`hassaan-cv.pdf`, `lib/cv/fixtures/*`, made by `make.mjs`) has no deny-list hit and no non-demo email.
  - `real-data-test-2` has 0 commits beyond `main`, so it adds nothing.
- **.gitignore**: covers `.portfolioforge.local.json`, `/export/`, `out/` (so `apps/site/out`), `.env` and `.env.*`, `test-results/`, `.private-denylist.txt` and `/*_PROMPT.md` (the run prompts). Checked with `git check-ignore -v --no-index`. `compare/` is missing (finding above).
- **Builder host binding**: the start files (`start-windows.bat:42`, `start-mac.command:47`, `start-linux.sh:47`) all run `pnpm dev:builder`. That script is `apps/builder/package.json:8,10`, which runs `next dev/start --hostname 127.0.0.1 --port 3200`. Started on 3300 with the same flags, netstat showed `127.0.0.1:3300 LISTENING` only. Live probe: local GET 200, foreign `Host` 403 (DNS rebinding refused), cross-origin POST 403. The builder was stopped afterwards.
- **Builder routes** (sub-review, 25 vitest files, 315 tests passed):
  - Every handler calls `refuse(req)` and has a body limit (`body.ts:9-23`).
  - Logo: https only, port 443, the typed domain and `www.` only. Every DNS answer must be public, with full private-range lists (IPv6 allows 2000::/3 only and refuses 6to4 and Teredo). The connection is pinned to the checked address with TLS checked against the name. Redirects are followed by hand, at most 3, and checked again.
  - Screenshot: every request goes through the address check, redirects are followed by hand, pop-ups and WebRTC are blocked, the run stops at 20 s, and the browser is closed in `finally`. The worker gap is listed above.
  - GitHub: the name is checked against GitHub's rules, the URL is fixed, no redirect is followed, 2 MB and 10 s.
  - Uploads: the type is read from the bytes, the file name is a hash, no SVG is ever written, and GET serves only `^[a-f0-9]{16}\.(webp|png|jpg|gif|pdf|mp4)$` with nosniff.
  - CV: cut at 10 MB while streaming, PDF and DOCX told apart by bytes, 200 pages and 10 s for a PDF.
  - Export: the folder comes from settings only, its real path is resolved, the refused list is checked twice, no link is followed, `safePath` is used, and writes go through a temp file and rename after a sha256 match.
  - Site save: paths must match `^uploads/...` and only the config file is written.
  - AI and settings: GET gives `keyLast4` and `hasKey` only, no key is logged, redirects are refused, a key is dropped when the origin changes, and plain http is allowed for localhost only.
- **XSS** (`SCRATCH/security/vt/xss.probe.ts`, run with the worktree's vitest against a scratch copy of the demo config, through `parseConfig` and `renderIssues` as in `pnpm validate`):
  - A name of `</script><script>alert(1)</script>` is accepted, but the JSON-LD escapes `<` (no raw `<`), and the token CSS has no `</`. The site has only three inline blocks (`apps/site/lib/root.tsx:36-39`). Everything else is React text, and Next escapes its flight data (`htmlEscapeJsonString`).
  - These links are all refused: `javascript:` (also with odd case, a leading space or a tab), `data:`, `vbscript:`, `http:`, `//host` and a quote-breaking https value, in socials. A `javascript:` link is also refused in a project link, `form.action` and `site.url`.
  - A section id with `</style>` and a CSS-injecting `look.colors.canvas` are refused.
  - Marks: `rich()` and `marks()` output escaped text only (`&lt;script&gt;`). An unsafe link is not drawn as a link.
  - The built pages (classic, studio, paper, forge) have 0 inline `on…=` attributes and 0 `javascript:` hrefs.
  - The only absolute URL in a resource-type tag is `<link rel="canonical" href="https://example.com/portfolio/">`, which loads nothing. Every other external host is a plain `<a>` link.
  - A search for raw-HTML sinks (`dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `srcDoc`) over `apps/site` and `packages`, leaving out only `*.test.*`, finds only the three blocks in `root.tsx`.
  - The blog body is drawn through `rich` and `marks` (`packages/sections/src/blog/blocks.tsx:1-13`), and code blocks as React text (`:64-70`).
- **pnpm audit**: `pnpm audit --prod` and the full `pnpm audit` both give "No known vulnerabilities found".
- **Workflows**:
  - Every action is pinned to a full SHA, with a version comment.
  - `ci.yml` has `contents: read`.
  - No workflow uses `pull_request_target`. No `secrets.*` are used or printed.
  - No `${{ }}` holding untrusted text (titles, branch names) is put into a `run:` step. Only `steps.pages.outputs.base_path` goes into `env`.
  - Dependabot updates the actions weekly, with a cooldown.

## Not checked

- The sandbox claims for the `claude` and `codex` programs (`cli.ts` flags, the environment list, temp-folder cleanup). Only their unit tests ran.
- The fencing of AI prompts and the number, link and email checks on AI replies.
- The XML escaping in the GitHub README cards.
- The allow-list for AI-made SVGs.
- The Translate rules.
- A live network test of Get logo or Get screenshot. The worker WebSocket gap was shown with a standalone probe, not through `takeShots`.
- A full site build with hostile values. The XSS check rendered the three inline blocks and the marks renderer directly, and relies on React and Next escaping for the rest.
- The e2e game snapshot PNGs were not viewed.
- The two generated blobs over 3 MB were not text-scanned.

## Summary

- Counts: blocker 2 (both Needs the author), high 0, medium 2, low 10.
- 1. The maintainer's personal-mailbox commit email and full name are on 827 commits on every branch, and on the `v0.1.0` tagger line. Publishing the history publishes them.
- 2. The messages of commits `02d9357` (on all branches, `main` included) and `72d305b` (on `studio-paper-rebuild`) match deny-list entry #3, a domain-like token. A fresh, squashed repository would avoid both blockers.
- 3. `compare/` (the real photo) is ignored only by the local `.git/info/exclude`, not by `.gitignore`. Also, a Web Worker can open a WebSocket past the screenshot browser's blocks (medium, reproduced).
- Fine: no key, `.env`, settings file, real photo or private CV text was found in any revision (pattern scan). The builder binds to 127.0.0.1 and refuses foreign Hosts. XSS probes are escaped or refused. `pnpm audit` is clean. Actions are SHA-pinned.
