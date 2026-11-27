# 1.3 Speed and weight (built site)

Auditor: speed. Scope: the built site only. The builder and upload checks belong to another auditor.
Commit audited: `94ba49c` (run/final-audit). Test sites: `SCRATCH/sites/<theme>` (demo config, `PAGES_BASE_PATH=/portfolio`).
Extra test site for games and video: `SCRATCH/speed/gamesite`. It is the demo config plus `hero.content.game: "snake"`, `games: ["snake","pairs"]` and a `video` section with a YouTube `link`, built from a scratch clone (`SCRATCH/speed/repo`) at the same commit.

Tools and raw data (all in SCRATCH):

- Lighthouse 12.8.2 with Playwright Chromium 1254, headless. Runner: `SCRATCH/lh/run-lighthouse.mjs`. Re-run with `cd SCRATCH && node lh/run-lighthouse.mjs lh/after`. Add `LH_SERVER=speed/serve-gz.mjs` for the gzip variant. Ports 5101 to 5106.
- Reports: `SCRATCH/lh/before/<page>-<preset>.(json|html)` use the plain static server (`tools/serve.mjs`) with no compression, as the brief asked. `SCRATCH/lh/before-gz/...` holds the same pages served gzipped, as GitHub Pages serves them, which is closer to what a visitor gets.
- Network logs: `SCRATCH/speed/net-<theme>.json` (`speed/net.mjs`). Traces and checks: `speed/trace.mjs`, `speed/busy.mjs`, `speed/anims.mjs`, `speed/raf.mjs`, the game check `speed/game.mjs` and the slow network check `speed/slow.mjs`.
- Screenshots: `SCRATCH/audit/shots/speed/<theme>-fast3g-<1|3|6>s.png`.

## Baseline (Lighthouse, plain server, no compression)

| Page     | Preset  | Perf | A11y | BP  | SEO | LCP    | CLS   | TBT       | Weight   |
| -------- | ------- | ---- | ---- | --- | --- | ------ | ----- | --------- | -------- |
| classic  | mobile  | 27   | 100  | 100 | 100 | 13.5 s | 0.022 | 11,050 ms | 2494 KiB |
| classic  | desktop | 49   | 100  | 100 | 100 | 2.4 s  | 0.002 | 2,700 ms  | 2494 KiB |
| terminal | mobile  | 51   | 100  | 100 | 100 | 12.5 s | 0     | 550 ms    | 1967 KiB |
| terminal | desktop | 80   | 100  | 100 | 100 | 2.3 s  | 0.127 | 120 ms    | 1996 KiB |
| forge    | mobile  | 31   | 100  | 100 | 100 | 13.1 s | 0     | 4,370 ms  | 2125 KiB |
| forge    | desktop | 55   | 100  | 100 | 100 | 2.3 s  | 0.005 | 1,030 ms  | 2118 KiB |
| paper    | mobile  | 48   | 100  | 100 | 100 | 13.0 s | 0     | 620 ms    | 1959 KiB |
| paper    | desktop | 84   | 100  | 100 | 100 | 2.4 s  | 0.001 | 120 ms    | 1959 KiB |
| studio   | mobile  | 44   | 100  | 100 | 100 | 12.9 s | 0     | 800 ms    | 2043 KiB |
| studio   | desktop | 86   | 100  | 100 | 100 | 2.3 s  | 0.005 | 50 ms     | 2043 KiB |
| blogpost | mobile  | 34   | 100  | 100 | 100 | 9.9 s  | 0     | 5,460 ms  | 1510 KiB |
| blogpost | desktop | 61   | 100  | 100 | 100 | 1.8 s  | 0     | 1,130 ms  | 1510 KiB |

## Same pages served gzipped (like GitHub Pages)

| Page     | Preset  | Perf | A11y | BP  | SEO | LCP   | CLS   | TBT       | Weight   |
| -------- | ------- | ---- | ---- | --- | --- | ----- | ----- | --------- | -------- |
| classic  | mobile  | 36   | 100  | 100 | 100 | 6.8 s | 0.022 | 11,680 ms | 1141 KiB |
| classic  | desktop | 58   | 100  | 100 | 100 | 1.4 s | 0.002 | 2,890 ms  | 1141 KiB |
| terminal | mobile  | 54   | 100  | 100 | 100 | 7.4 s | 0     | 820 ms    | 1074 KiB |
| terminal | desktop | 51   | 100  | 100 | 100 | 1.8 s | 0.289 | 570 ms    | 1102 KiB |
| forge    | mobile  | 39   | 100  | 100 | 100 | 7.9 s | 0.02  | 3,930 ms  | 1197 KiB |
| forge    | desktop | 64   | 100  | 100 | 100 | 1.5 s | 0.005 | 1,000 ms  | 1189 KiB |
| paper    | mobile  | 43   | 100  | 100 | 100 | 8.3 s | 0     | 1,540 ms  | 1207 KiB |
| paper    | desktop | 80   | 100  | 100 | 100 | 1.6 s | 0.001 | 330 ms    | 1207 KiB |
| studio   | mobile  | 51   | 100  | 100 | 100 | 8.0 s | 0     | 800 ms    | 1176 KiB |
| studio   | desktop | 80   | 100  | 100 | 100 | 1.5 s | 0.005 | 310 ms    | 1176 KiB |
| blogpost | mobile  | 44   | 100  | 100 | 100 | 6.0 s | 0     | 3,770 ms  | 859 KiB  |
| blogpost | desktop | 59   | 100  | 100 | 100 | 1.2 s | 0.143 | 1,600 ms  | 859 KiB  |

Accessibility, Best Practices and SEO score 100 on all 24 runs. Performance is under 90 everywhere; the best score is 86. The findings below give the causes.

Each page ran once, so these are single runs. Expect noise: terminal desktop went from 80 to 51 between the two servers, mostly through CLS (0.127 to 0.289). A rerun of blog post desktop on the gzip server gave TBT 2,270 ms where the table run gave 1,600 ms. Compare "after" against the same server, and run each page at least twice.

The classic weight of 2,494 KiB on the plain server includes two extra copies of the 191 KiB alpine-lake scene. `tools/serve.mjs` sends no cache headers, so the browser fetches the file three times (once without CORS, twice with it). On the gzip server, which sends `max-age=600` as GitHub Pages does, two of the three requests are served from cache (transferSize 0). It is not a real-site problem, so it is not listed as a finding.

**Warning on TBT:** most of Lighthouse's TBT comes from one "Unattributable" long task: 10 s on classic mobile, 6.8 s on blog post mobile and 2.4 s on blog post desktop. A blog post desktop rerun with `--save-assets` (`SCRATCH/speed/lhtrace/bp-0.trace.json`) shows a 2,367 ms `RunTask` on `CrRendererMain`, with a matching 2,365 ms one on the Compositor thread. That task holds no script, style, layout or paint events, only paint markers. A Playwright trace of the same page at 1x CPU shows 117 ms of long tasks in total. So that task looks like a headless Lighthouse effect (the renderer waiting on the compositor or GPU), not page work, and fixes may not move the Lighthouse TBT or score much. The main-thread finding below uses Playwright traces instead.

## Findings

### Classic and Midnight (forge) keep a phone's main thread busy, mostly from hero motion

- Severity: high
- Where: the hero (and on Classic also the nav) of Classic and Forge. Candidates in that area: `packages/themes/src/classic/flip-sentences.tsx` with `flip-motion.tsx` (framer-motion flips the line every 3 s, animating `filter: blur()` and `y` from JS); `packages/themes/src/classic/classic.css:733-784` (`avatar-ring-spin`, a masked conic gradient that spins forever); the Forge sparks (`forge-drift`); and hydration of the whole page (2,243 DOM elements on Classic). The single part to blame is not proven. Hiding the avatar, the flip line or the canvases one at a time did not lower the busy time clearly, because the default itself ranged from 1,449 to 1,874 ms between runs.
- Proof (Playwright, Chromium 1254, 4x CPU, 412 px mobile):
  - First ~13 s (`speed/trace.mjs`): long tasks add up to 12.4 s on classic, 9.8 s on forge, 4.7 s on paper and 2.4 s on the blog post.
  - After 8 s, Classic is still 70-95 % busy every second, mostly in `FireAnimationFrame`, `Commit` and style recalc.
  - Steady state, a 5 s window after 6 s (`speed/busy.mjs`), Classic: 1,449-1,874 ms busy by default, 329 ms with reduced motion, 1,321 ms with CSS animations off, 13 ms with JS off. There are 122 style recalcs per 5 s. With `#hero` hidden it is 668 ms, and with `header` hidden 1,089 ms.
  - Forge: 851 ms busy by default, 4 ms with `#hero` hidden.
  - `speed/raf.mjs`: framer-motion's frame loop is the only steady rAF caller (42 calls per 5 s on both).
  - Lighthouse TBT (11,050 ms on classic mobile, 4,370 ms on forge mobile) points the same way, but it is inflated by the empty long task described above.
- Who it hurts: visitors on a mid or low-end phone (slow taps, janky scroll, battery drain).
- Suggested fix: profile the hero with each part removed in a build, not with CSS hiding. The likely wins are the flip line using opacity and transform only (or plain CSS, which also drops framer-motion) and the avatar ring pausing when off-screen.

### Classic's hero avatar stays invisible until JavaScript runs (LCP waits for hydration)

- Severity: medium
- Where: `packages/themes/src/classic/pixel-avatar.tsx:429` puts the real `<img>` at `opacity-0` until the `show` state is set from a `useEffect` after the pixel intro, with a canvas over it (`:434`). The server HTML ships the picture invisible.
- Proof: Lighthouse classic mobile lcp-breakdown-insight: resource load duration 15 ms, element render delay 7,227 ms. The LCP element is that `img`. The Fast 3G screenshot at 3 s (`shots/speed/classic-fast3g-3s.png`) shows an empty circle in the hero and in the nav while all the text is already there, because 2-3 of 8 scripts have loaded. With JS off the avatar never shows.
- Who it hurts: visitors on a slow phone or link (the first thing they see is an empty circle), the LCP score, and visitors without JS.
- Suggested fix: render the `<img>` visible in the server HTML and start the pixel intro only once hydrated (or not at all when the picture is already on screen). A `<noscript>` fallback alone does not fix the slow-JS case.

### Every built-in scene on the page downloads at once, even far below the fold

- Severity: high
- Where: `packages/engine/src/builtins.tsx:226-238`. A scene is drawn as an SVG `<image href>`, and SVG images have no `loading="lazy"`. Scenes are used for project covers, blog covers and the demo avatar.
- Proof: network log at load with no scrolling (`speed/net-<theme>.json`): 676 KiB of images on every theme (alpine-lake 191 K, rainy-city 270 K, coastal-lighthouse 215 K; classic shows 1,058 KiB only because of the cache-less test server) and 461 KiB on the blog post. Scrolling the whole page afterwards loads 0 more bytes, so nothing is deferred. Images are 55-60 % of the gzipped page weight (1,074-1,207 KiB in total in `lh/before-gz`).
- Who it hurts: visitors on mobile data. Mobile LCP is 6.0-8.3 s in the gzip run.
- Suggested fix: draw scenes used outside the hero as `<img loading="lazy" decoding="async" width height>` with object-fit cover instead of an SVG `<image>`, and keep the hero's scene eager.

### Scene pictures are large for the size they are shown at

- Severity: medium
- Where: `packages/engine/src/landscapes.ts` and `pixel-scenes.ts`. All 20 scenes are 1440x480 lossy WebP of 144-315 KiB each.
- Proof: Lighthouse image-delivery-insight on classic mobile reports "Est savings of 548 KiB". The classic avatar draws the 1440x480 alpine-lake file at 180x180 px (`speed/net-classic.json` imgs: natural 1440x480, shown 180x180). Project cover cards draw it about 400 px wide.
- Who it hurts: visitors on mobile data.
- Suggested fix: re-encode the scenes at a lower quality, or add a ~720 px copy for cards and avatars. The site's `scenes/[file]` route could write that copy.

### Web fonts shift the layout on Terminal desktop (CLS 0.289) and the blog post (0.143)

- Severity: medium
- Where: the Terminal theme fonts (JetBrains Mono in 4 weights plus Cascadia Code) and Classic's Inter on the blog post list. The build has no `<link rel="preload" as="font">` and no metric-matched fallback (`size-adjust`).
- Proof: Lighthouse terminal-desktop CLS is 0.127 (plain server) and 0.289 (gzip run). The culprits are `div.term-window` and `section#about`, with the cause "Web font loaded" for jetbrains-mono-latin-400/500/600/700 and cascadia-code-latin-400. blogpost-desktop (gzip run) CLS is 0.143, culprit `ul.grid`, cause "Web font loaded" for inter-latin-400/500/600/700. A good CLS is under 0.1.
- Who it hurts: visitors (the text jumps), and the person's Lighthouse score.
- Suggested fix: preload the one or two font files used above the fold, and add a fallback `@font-face` with `size-adjust`/`ascent-override`.

### Render-blocking CSS, mostly unused on the page

- Severity: medium
- Where: the shared stylesheet chunk (classic `3dfjxqzi9c2c4.css`, 102 KB; each themed build has a 97-102 KB equivalent), plus the theme's own CSS (51-67 KB) and a 21 KB inline `<style>`.
- Proof: stylesheets come to 119 KiB (classic) through 180 KiB (studio) raw per page. Lighthouse unused-css-rules reports 97-147 KiB unused, including 68 % of the shared chunk and 87 % of the inline style on classic. render-blocking-insight on mobile is 1,260-2,600 ms. The theme CSS itself is split well: the terminal chunk holds only `data-theme=terminal` rules, and the shared chunk has only 22 classic, 5 studio and 1 paper selectors.
- Who it hurts: visitors (first paint is 2.3 s on mobile with gzip).
- Suggested fix: lower priority. Split the section kit's CSS by kind, or inline only the critical CSS.

### About 270 KiB of gzipped JavaScript on every page, with framer-motion and two UI libraries on first view

- Severity: medium
- Where: the initial chunks on classic (raw / gzip):
  - `09cglp0e7vder.js`: React DOM and Next, 224 / 70 KiB
  - `01r7b0xd0vhn0.js`: Next router, 179 / 48 KiB
  - `1lruy3-myyk42.js`: app code with Radix and Headless UI, 180 / 61 KiB
  - `3qb5jg66n88cm.js`: framer-motion, 121 / 40 KiB
  - `1h0cbeh968zdd.js`: Radix dismissable layer and contact, 62 / 24 KiB
  - the rest: 76 KiB raw
- Proof: each home page loads 718-867 KiB of JS raw (`speed/net-*.json`). Lighthouse reports unused-javascript of 371-478 KiB and legacy-javascript of 43 KiB (polyfills such as Array.prototype.at in `09cglp0e7vder.js`). framer-motion is lazy-loaded (`flip-sentences.tsx:9`), but its trigger (the hero line is in view) is true at once, so it loads on first view anyway.
- Who it hurts: visitors on a phone. The parse and run time adds to the TBT finding above.
- Suggested fix: move the flip animation to CSS so framer-motion is not needed; use only one of Radix and Headless UI; set a modern browserslist so Next drops the legacy polyfills.

### Classic home HTML is 377 KB (70 KB gzipped)

- Severity: low
- Where: classic's `index.html`. The other themes: terminal 298 KB, forge 237 KB, paper 143 KB, studio 171 KB.
- Proof: the RSC flight payload (`self.__next_f.push`) takes 157 KB of the 386 KB file and repeats the markup. The activity graph SVG is 33 KB. Largest sections: activity 35 K, stack 29 K, projects 26 K. On Fast 3G without compression the page is still blank at 1 s (`shots/speed/*-fast3g-1s.png`).
- Who it hurts: visitors on a slow link. GitHub Pages gzips the file, so it is 70 KB on the wire.
- Suggested fix: optional. Fewer client components in the sections would make the flight payload smaller.

### The LCP image has no fetchpriority=high, and the avatar img has no width/height

- Severity: low
- Where: the hero avatar `<img>` in `pixel-avatar.tsx:419` (Classic) and the scene `<image>` in the Terminal hero.
- Proof: Lighthouse lcp-discovery-insight fails on classic with "fetchpriority=high should be applied: false". On classic this is not the bottleneck: the file loads in 15 ms and then waits on JS (see the avatar finding above). The avatar `img` is the only `<img>` on any demo home page, and it has no `width` or `height` (`net-classic.json`: both null). It sits in a fixed-size box, so it causes no layout shift today.
- Who it hurts: visitors (slightly later LCP).
- Suggested fix: add `fetchPriority="high"` to the hero's eager picture, after the avatar fix above.

### Paper loads 10 font files (234 KiB)

- Severity: low
- Where: the Paper theme fonts: Newsreader 400, 400 italic, 500, 600, 700 and 800, and Inter 400, 500, 600 and 700.
- Proof: `speed/net-paper.json` shows 10 woff2 files, 234 KiB. Every face is used on the page (the `document.fonts` loaded list), so none is wasted, but six Newsreader faces is a lot.
- Who it hurts: visitors on slow mobile.
- Suggested fix: optional. Drop one or two Newsreader weights, or use its variable font.

## Checked and fine

- Games load only on Play. Checked on `SCRATCH/speed/gamesite` (hero `game: snake`, `games: [snake, pairs]`). Before Play the page loads 9 JS files, 838 KiB, the same set and size as the demo without a game (840 KiB), and no game chunk. Pressing Play loads one new chunk, `3ukytgx6la6je.js` (18 KiB). The football, volleyball and cricket chunks with bitmap art (148-542 KB) are referenced only from JS, never from HTML (`speed/game.mjs`).
- Video: with a YouTube `link`, nothing goes to YouTube or ytimg before Play (0 requests, no iframe). The section shows a link, "Play video: Intro (from YouTube)". Uploaded MP4s use `preload="metadata"` (`packages/sections/src/video/player.tsx:39`, `packages/themes/src/classic/loop-video.tsx:64`).
- Fonts: every `@font-face` in the built CSS has `font-display: swap` (35-37 per theme). All files are `latin`-subset woff2, and only the faces a page uses are downloaded (checked against `document.fonts` for each theme).
- Unused theme CSS: each theme's own stylesheet holds only its own `data-theme` rules (for example, terminal has 326 terminal rules and none for other themes). The shared chunk has only 28 selectors for other themes.
- Uploaded pictures: `packages/engine/src/picture.tsx:50-58` writes `width`, `height`, `loading="lazy"` and `decoding="async"`. Hero pictures pass `eager` (`hero/parts.tsx:22,64` and each themed hero). Lightbox copies are `eager` but render only when opened. The demo has no upload, so this check comes from the code, not from a network log.
- No page makes a third-party request (Lighthouse third-parties: 0).
- Slow network (Fast 3G: 562 ms RTT, 1.44 Mbps; mobile 390 px; `speed/slow.mjs`): all five themes show the name, headline, bio and buttons at 3 s. At that point 1-4 of 8 scripts and 0 web fonts have loaded, and the text shows in the fallback font, so there is no invisible text. At 1 s every page is still blank, also on the gzip server (classic: `classic-gz-fast3g-1s.png`). With a 562 ms round trip, the HTML and the render-blocking CSS cannot arrive in 1 s, so this is expected. The load event fires at 11.4-12.5 s (9.1 s for classic gzipped). The only exception to "readable at 3 s" is the Classic avatar (finding above). With JavaScript off the whole page renders (2,899 nodes). Screenshots: `SCRATCH/audit/shots/speed/<theme>-fast3g-{1,3,6}s.png`.
- CLS is under 0.03 everywhere except Terminal desktop and the blog post on desktop (finding above).
- Not checked here: the builder timings and memory, and upload re-encoding, EXIF/GPS removal and MP4 box blanking. Those belong to the other auditor.
