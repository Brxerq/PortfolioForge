# Security

## Supported versions

There are no tagged releases yet. Security fixes go to the latest commit on `main` only.

## Report a vulnerability

Do not open a public issue for a security problem.

Use GitHub's private vulnerability reporting: open the repository's **Security** tab and choose **Report a vulnerability** (the repository's address followed by `/security/advisories/new`). Include the steps to reproduce the problem and the commit you used.

Maintainers: this form works only while private vulnerability reporting is turned on in the repository's settings.

We aim to reply within 7 days.

## Scope

PortfolioForge runs on your own machine and makes a static site. Problems we care about most:

- Script injection through user content, rich text, SVG uploads or links.
- Generated sites that load third-party resources or leak data. Two requests are by design: the contact form's POST (next line), and a YouTube or Vimeo player (from `www.youtube-nocookie.com` or `player.vimeo.com`), which loads only after the visitor presses Play on a video section that links to one.
- The contact form posts only when the person sets `form.action`: one request to that address, on Send, with the visitor's name, email and message in the body (never in the address). A site with no `form.action` makes no request and opens the visitor's mail app.
- Image uploads that keep private metadata (for example GPS location).
- Uploaded MP4 videos have their location and other user-data metadata blanked; other camera data may remain.
- The CV PDF is published byte for byte, so its document metadata (author, software, dates) ships with it: remove what you do not want to share before you upload it.
- The start files (`start-windows.bat`, `start-mac.command`, `start-linux.sh`) may install pnpm for the whole computer, with corepack or `npm install -g`.
- A key or setting that leaves `.portfolioforge.local.json`: in a route reply, a log, an error, the browser's storage, `apps/site` or git.
- The `claude` or `codex` program reading a file, running a command or using the web during a builder request.
- Export writing, replacing or deleting a file outside its folder, inside `.git`, or a file the person changed.
- "Get logo" reaching anything but the typed company's own public site.
- "Get from GitHub" reaching anything but `https://github.com/users/<name>/contributions`, or sending more than the user name.
- "Get screenshot" making the hidden browser load anything but public https addresses, or keeping anything after the run.
- An AI reply that changes the config without the person's Accept, or a cleaned SVG that still runs code.

## What the builder does to stay safe

- Keys and AI settings are kept in `.portfolioforge.local.json` in the repo root (gitignored, owner-only on Linux and macOS; on Windows the file gets the access rights of the folder it is in, so keep the repo in your own user folder on a shared computer). The browser sends a key once to save it; after that only the builder's server reads it. No route returns it; the screen shows its last 4 characters.
- A saved key is dropped when the base URL moves to another host. Plain `http://` base URLs are allowed only for this computer (`localhost`, `127.0.0.1`, `[::1]`).
- The `claude` and `codex` programs: no shell, arguments as a list, the prompt on stdin, a new empty temp folder (per user) as the working folder, only a short list of environment variables passed on, a time limit, and a kill on Cancel. On Windows, a program (or the site build) still running when the builder is closed some other way than Ctrl+C in its console is not stopped by the builder; its `pf-ai-*` run folder is left in the temp folder, and the builder deletes such folders (only `pf-ai-` and 6 letters or digits, as it names them, only directly in the temp folder or its own runs folder, only older than 10 minutes before its start) when it next starts. Claude runs with every built-in tool and every MCP tool denied by name, no user settings, and no CLAUDE.md or AGENTS.md files (organization-managed settings and hooks still apply). Codex runs in its read-only sandbox with web search off, no user config or rules files, and every feature it reports as on passed to `--disable` (the list is read before every run with the run's `-c` overrides, twice: with an empty Codex home, as the run's `--ignore-user-config` sees it, and with the person's own; a feature on in either is turned off). If a feature still shows as on after that, or `shell_tool` (the command tool) is not off, Codex is not run. Two exceptions: features in the `removed` stage, and `unified_exec`, which Codex keeps on whatever is asked (it sets how commands run). Codex keeps its `apply_patch` file-edit tool for some models and has no switch to remove it: the read-only sandbox is what stops it from changing files. Codex's global `AGENTS.md` in its own home folder still loads. No real prompt has been run against either program yet, so treat both program connections as unverified: the hand check is in `docs/ROADMAP.md`. Program folders inside the repo or a `node_modules` folder are skipped. The builder never reads the programs' login tokens. Connect reads only the exit code of `claude auth status` or `codex login status`, so it cannot tell a subscription login from an API key set up inside the program; the builder's own `ANTHROPIC_API_KEY` and `OPENAI_*` are not passed on.
- Text sent to an AI (CV text, page content) is fenced: any `<cv` or `<content` tag inside it is escaped, so it cannot close the fence. A reply that adds a link, email or number that was not in the text sent is refused by the skills that rewrite text. Numbers are checked one by one, so a number already in the text that moves to another place is not caught.
- Translate sends only the page's texts (no pictures, keys or settings), fenced the same way. A translation is refused when it adds or drops a digit, a link or a `**`/`*` mark, or is over its field's limit after one retry to shorten it. Companies, schools, issuers and quotes are not sent, nor the person's name unless they ask.
- `POST /api/cv` reads at most 10 MB, cut off while streaming, tells PDF and DOCX apart by their bytes, and writes no file and makes no network call. A PDF is read for at most 200 pages and 10 s; a DOCX for at most 5 MB of unzipped XML.
- Export writes only to the folder from settings, never one named in a request. It resolves the real path first, then refuses network and device paths, any `.git` folder, the repo (its worktree and main checkout) and any pnpm workspace except the repo's own `export/`, drive roots, the home folder and the folders beside it, system folders, on Windows names ending in a dot or space, links, and a non-empty folder without its marker. It checks again right before the first write. It replaces or deletes only files whose sha256 matches what it wrote (the marker lists them; a file that differs only by CRLF line endings, as a git clone on Windows makes it, counts as the same, but only for text: a file with a NUL byte must match exactly); a file it cannot read is never replaced or deleted. It writes through a temp file and rename, and never touches `.git`. The build runs with no shell and the same short list of environment variables as the AI programs, with a time limit and a kill on Cancel.
- The builder keeps your draft (the whole config, with your profile, email and phone) in the browser's storage for `http://127.0.0.1:3200` (`pf-builder-config`), so it is there when you come back. It stays until you clear that site's data in the browser. On a shared computer, clear it when you are done.
- The builder listens on `127.0.0.1` only, so other computers on the network cannot reach it. Every builder route refuses requests from other sites and other hosts, and has a size limit.
- Get logo: `https` only, port 443, the typed domain and its `www.` form only. Every DNS answer must be a public address, and the connection goes to the checked address with TLS verified against the name. Redirects are followed by hand, at most 3, and checked again. 10 s and 5 MB in all, 3 s per address. The bytes must pass the same picture check as an upload, except that a PNG with camera data is offered (it is drawn again before upload, which drops that data). An SVG file (its root element is `<svg>`) is shown only in an `<img>` and drawn to pixels in the browser before upload, where it runs no script and loads nothing; the SVG itself is never saved. A `favicon.ico` is used only for a PNG inside it.
- Get from GitHub (Activity section): only on a button press, only the typed user name (checked against GitHub's name rules first), one fixed address `https://github.com/users/<name>/contributions`, redirects not followed, at most 2 MB and 10 s. The reply is read as text for its dates, shades and counts only; a page that cannot be read in full changes nothing. The numbers are kept in the config, so the built site makes no request to GitHub. Edit with AI never sends or changes them.
- Get screenshot: a hidden Chromium on this computer opens only the typed link (`https`, port 443, a domain name, no login). Each run gets two new, empty browser contexts (desktop and phone) with no cookies or storage kept, no permissions, no downloads and service workers blocked; the browser is closed at the end, at 20 s and on Cancel. Every request the page makes (the page, its scripts, styles, images, frames, also in pop-ups) goes through Playwright's request routing (`context.route`): it is allowed only when it is `https` on the usual port with no login and every DNS answer for its host is a public address (the same check as Get logo). Allowed requests are fetched by Playwright itself (`route.fetch`, with TLS verified) and handed to the page; redirects are followed by hand, at most 5, and each link is checked before it is fetched (the page opens at its final address). Requests from a pop-up are blocked and pop-ups are closed; WebSockets are closed, WebRTC and WebTransport are removed from the page, QUIC is off, JavaScript dialogs are dismissed and DNS prefetch is off. Not covered: a `rel=preconnect` hint may still open a bare connection (no request is sent on it). Not pinned: the name is looked up again by Playwright after the check, so a name that changes its answer in between could point at a private address; TLS is still verified against the name, so such a request fails unless that private host has a valid certificate for it. The pictures go back to the builder page for a preview only; nothing is saved until the person accepts one, and then it goes through the normal upload (re-encoded to WebP, alt text or decorative needed).
- GitHub README cards: all config text is XML-escaped; no script, event attribute, link, `url()` or `foreignObject`. In `README.md`, bare addresses, `@handle` and `#123` get an invisible word joiner so GitHub does not link them, and only `https:` and `mailto:` links are written.
- AI SVG designs are rebuilt from an allow-list of elements and attributes (no scripts, no outside links, no event attributes), drawn to a PNG in the browser, and only the PNG is saved.
- SVG uploads: the builder never writes one. A hand-written config may name an `uploads/*.svg` file; pages show it only in an `<img>`, where it runs no script, but opened at its own address it runs on the site's domain. `pnpm validate` fails when such a file holds `<script`, `<foreignObject`, an `on…=` attribute or a `javascript:` link. This is a text check, not a sanitiser. All project sites of one GitHub user share one origin (`<user>.github.io`).

## Next.js telemetry

The builder and the dev server run on Next.js, which can send anonymous usage data to Vercel. This repo turns it off where it can: the start files and both `next.config.ts` files set `NEXT_TELEMETRY_DISABLED=1`, so the start files, `pnpm build:site` and `pnpm build:builder` send nothing. One case is left: `pnpm dev` or `pnpm dev:builder` typed in a terminal may still send usage data when it stops. To turn that off too, run this once in the repo root (it sets it for your user account):

```bash
pnpm --filter @portfolioforge/site exec next telemetry disable
```

The built site holds no telemetry.
