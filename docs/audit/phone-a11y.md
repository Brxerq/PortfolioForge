# Audit 1.5 (phone, tablet, browsers) and 1.6 (accessibility)

Scope: the built test sites in `SCRATCH/sites/` (classic, terminal, forge, paper, studio and `full`), plus 10 extra builds made for this audit with `SCRATCH/a11y/build-big.mjs` in `fa-sites`. The `fa-sites` worktree was left clean: the script refuses to start on a dirty tree and restores the config with `git checkout`.

- `<theme>-big`: `look.motion: none`, a 3-picture `gallery` section and projects `page: true`.
- `<theme>-ts24`: `look.textSize: 24`, the same gallery and `page: true`.

All scripts are in `SCRATCH/a11y/` and raw results in `SCRATCH/a11y/out/`. Screenshots are in `SCRATCH/audit/shots/phone-a11y/`. Ports used: 5401 to 5430. Every server is stopped (netstat shows no listener in 5401 to 5430).

Tools: Playwright 1.65 (Chromium 1254) and @axe-core/playwright 4.14 with tags wcag2a, wcag2aa, wcag21a, wcag21aa and wcag22aa.

## Findings

### Search button's accessible name does not contain its visible text (WCAG 2.5.3 Label in Name)

- Severity: high (axe "serious" on every theme's home and blog post; the brief asks for zero serious)
- Where: `packages/themes/src/classic/command-menu.tsx:153` (`aria-label={t.openCommandMenu}`), used by every theme's top bar.
- Proof:
  - axe tags this rule `wcag21a, wcag253` and does not mark it experimental, so it runs under the repo's WCAG tag set.
  - `SCRATCH/a11y/out/axe.json` reports rule `label-content-name-mismatch` on classic (`[class~="sm:h-8"]`), terminal (`.term-search`), forge (`.forge-search`), paper and studio (`button[data-slot=command-menu-trigger]`), in light and dark mode at desktop width.
  - The visible text is "Search… Ctrl K" (Studio: "Search…"), but the accessible name is "Open command menu" (`SCRATCH/a11y/insp.mjs`).
- Who it hurts: visitors who use voice control. Saying "click Search" does nothing.
- Suggested fix: start the name with the visible word, for example `aria-label="Search (Ctrl K)"`, or drop the `aria-label` and add `aria-keyshortcuts="Control+K"`. Add the new string in every language.

### Project links: accessible name does not contain the visible text (2.5.3), Forge and Terminal

- Severity: medium (axe serious; Forge 6 to 8 nodes a page, Terminal 1 to 3)
- Where:
  - `packages/sections/src/themed/forge/projects-view.tsx:43`: visible "Open site", name "Open Pulse Board (opens in a new tab)". The same pattern is in `forge/open-source.tsx:34` and `forge/hero.tsx:170`.
  - `packages/sections/src/themed/terminal/projects.tsx:85`: visible text `example.com/projects/pulse-board`, name "Open Pulse Board (opens in a new tab)". The same pattern is in `terminal/open-source.tsx:29` and `terminal/services.tsx:23`.
  - `packages/themes/src/terminal/shell.tsx:271`: the prompt link shows "~/hassaan $", but its name is "Home".
- Proof: `SCRATCH/a11y/out/axe.json` and `axe-big.json` report rule `label-content-name-mismatch` on `.forge-ghost` and `.term-proj-link > a` (home and `/projects/` page, desktop and phone) and on `.term-ps`.
- Who it hurts: voice control users.
- Suggested fix: put the visible text first in the name, for example "Open site: Pulse Board (opens in a new tab)". Or keep the visible text as the name and add the project name with `aria-describedby`.

### Target size below 24 px with no spacing (WCAG 2.5.8): section page "Home" link and Terminal project links

- Severity: medium (axe "serious" `target-size`)
- Where:
  - `packages/engine/src/page.tsx:429` (`<a className="link" ...>` back to Home on a section page): 40×17 px at 390 wide.
  - Terminal `.term-proj-link a`: 269×18 px. Terminal open-source "docs" link: 34×18 px.
- Proof:
  - axe `target-size` on `full /projects/` and `classic-big /projects/` (phone, light and dark), and on `terminal-big /projects/` (phone).
  - My own 2.5.8 check, a 24 px circle that meets another target, flags the Terminal links at 320 to 768 wide (`out/layout.log`, column `s24`; per-element detail for 320 and 390 in `SCRATCH/a11y/out/layout-terminal-phone.json`, field `small24`).
- Who it hurts: phone visitors and visitors with limited hand control.
- Suggested fix: give these links `min-block-size: 1.5rem` (24 px) with `inline-flex` and `align-items: center`, or more padding.

### `look.textSize: 24` cuts text off at phone widths (WCAG 1.4.4 and 1.4.10)

- Severity: medium (a setting the person chooses; visible text is lost, and nothing scrolls to reach it)
- Where: `<main class="max-w-[100vw]">` clips sideways (`overflow-x` clip). Seen in Classic, Terminal and Studio at 320 wide, and in Terminal at 390.
- Proof:
  - `SCRATCH/a11y/out/layout-ts24.log` and `layout-<theme>-ts24.json` (field `clipped`). The numbers are the element's left and right edges in px, then the clipping box's.
  - Terminal 390: the project description and the link `example.com/projects/pulse-board` reach 75..416 inside a 13..377 box.
  - Classic 320: client buttons "02 Acme Valley" (193..373) and the experience durations "1y 9m" (309..341) are cut.
  - Studio 320: the email and the client names are cut.
  - The edge numbers are the proof. The screenshots below are element screenshots, cropped to the element's box, so they only illustrate it.
  - Screenshots: `ts24-terminal-projects-390.png` ("A live dashboard that …" is cut at the right edge), `ts24-classic-clients-320.png` (the right column of client buttons is cut), `ts24-studio-top-320.png` (the name in the bar is shortened to "Has…").
  - Forge and Paper at 24 px, and all themes at 390+ except Terminal, are clean.
- Who it hurts: visitors on small phones, on sites whose owner chose large text for readability.
- Suggested fix:
  - Let long strings wrap: `overflow-wrap: anywhere` on links and descriptions.
  - Let the Classic client grid drop to one column when it has no room, for example `repeat(auto-fit, minmax(10rem, 1fr))`.
  - Let Terminal's readme text and link column shrink (`min-width: 0`).

### `look.motion: none` does not stop the Classic clients globe

- Severity: medium
- Where: `packages/themes/src/classic/globe.tsx:57` checks only `prefers-reduced-motion`, so `look.motion` is never consulted.
- Proof:
  - With `look.motion: none` (`classic-big`), the page runs a 60 fps `requestAnimationFrame` loop while the clients section is on screen. `SCRATCH/a11y/raf.mjs` traces it to the same frame function as in the default build.
  - Two screenshots of `#clients` 1.2 s apart differ (`SCRATCH/a11y/move.mjs`; `motion-none-classic-big-clients.png`).
  - With `prefers-reduced-motion: reduce` the loop stops, which is correct.
- Who it hurts: visitors who are sensitive to motion, on a site whose owner turned motion off. It also breaks the promise of the setting.
- Suggested fix: also stop the globe when the page's motion is `none` (for example `html[data-motion='none']`, the same signal the other effects read).

### Rotating headlines keep changing with reduced motion and with motion none, and have no pause (WCAG 2.2.2)

- Severity: medium
- Where: `packages/themes/src/classic/flip-sentences.tsx:32`: a `setInterval` with no motion check and no pause control. Used by the Classic hero (`sections/src/hero/variants/d-classic.tsx:2`) and the Forge hero.
- Proof: `SCRATCH/a11y/rot.mjs` samples the line for 12 s. It turns through "Full-stack developer", "Interface tinkerer" and "Coffee-powered debugger", with a 300 ms opacity fade, in all of these cases:
  - Classic and Forge with `reducedMotion: 'reduce'`
  - `classic-big` (`look.motion: none`)
- Who it hurts: visitors with attention or vestibular needs, and screen reader users when the text changes under them. Content that updates by itself for more than 5 s needs a way to pause it.
- Suggested fix: with reduced motion or `look.motion: none`, show the first headline only and do not start the interval. Optionally pause it on hover and focus.

### Forge phone dock hides the focused link (WCAG 2.4.11 Focus Not Obscured)

- Severity: medium
- Where: the Forge theme's fixed bottom dock on phones (`.forge-dock`, at 776..836 px in an 844 px tall viewport).
- Proof:
  - `SCRATCH/a11y/lb.mjs`: with Tab at 390×844, the focused "Open Corner Shop (opens in a new tab)" link sits at 813..844 under `.forge-dock`.
  - Screenshot `forge-phone-focus-obscured-3.png`: only the orange edge of the focus ring shows below the dock.
  - A second walk waits 400 ms after each Tab (`SCRATCH/a11y/obsc.mjs`). It finds 10 stops whose centre is covered; 2 are the bar's own links.
  - The other 8 are page content, under `.forge-nav` or `.forge-dock`: "Open Corner Shop", "pocket-router", "Open the pocket-router page", "Recipe Search", "hassaan@example.com", "Write a message", and the section links "AI demos" and "Testimonials".
- Who it hurts: keyboard users on a phone or tablet with a keyboard, and switch users.
- Suggested fix: add `scroll-padding-bottom` on `html` equal to the dock height (plus a gap) while the dock shows. Do the same for the top bar with `scroll-padding-top`.

### Forge desktop: keyboard focus lands on nav links scrolled out of the top bar

- Severity: medium (WCAG 2.4.7 and 2.4.11: focus is not visible)
- Where: the Forge top bar's nav strip at 1440 wide (`a.forge-slot` in `packages/themes/src/forge/shell.tsx`). Its links do not fit, so the strip scrolls sideways and starts scrolled to the active section ("Contact" after a full scroll).
- Proof:
  - `SCRATCH/a11y/obsc.mjs`, with a 400 ms wait after each Tab, finds 4 focused links outside the viewport: "In numbers" (left −401 px), "Experience" (−282), "Clients" (−163) and "Live sites" (−76..25).
  - Screenshot `obscured-forge-1440-1.png` was taken with "In numbers" focused. The bar still shows "ucation · Certificates · Testimonials · Blog · Contact" (the strip cuts "Education" to "ucation"), and no focus ring is on screen.
- Who it hurts: keyboard users on desktop, who cannot see where focus is for the first 4 Tabs after the skip link.
- Suggested fix: scroll the focused link into view inside the strip on `focus` (`scrollIntoView({ inline: 'nearest', block: 'nearest' })`), or leave out of the strip the links that do not fit (Classic does this with `cut-links.ts`).

### `aria-label="at"` on a plain `<span>` (ARIA not allowed there)

- Severity: low
- Where: `packages/sections/src/about/variants/classic.tsx:97`, `packages/sections/src/themed/forge/about.tsx:115` and `packages/sections/src/themed/paper/about.tsx:67` (`<span aria-label={…section.at}>@</span>`).
- Proof: axe `aria-prohibited-attr` lists it as "incomplete" on Classic, Forge and Paper (`SCRATCH/a11y/cc.mjs`). Screen readers ignore `aria-label` on a span with no role, so the label does nothing, and some read "@" anyway.
- Who it hurts: screen reader users (small), and it is noise in axe runs.
- Suggested fix: use `<span aria-hidden="true">@</span><span className="sr-only">{at}</span>`, or give the span `role="img"`.

### Studio phone top bar: the nav strip is 41 px wide at 320 and sits under the menu button

- Severity: low
- Where: Studio `.st-nav ul` (a sideways scroller) next to `.st-menu-button` (`packages/themes/src/studio/shell.tsx:138`).
- Proof:
  - At 320 the strip is 41 px wide and shows "In nu" (`SCRATCH/a11y/hdr.mjs`; `v-studio-hdr-320.png`).
  - At 390 it is 110 px wide. The keyboard walk finds "Live sites" focused under the menu button (`keyboard-studio-big.json`, phone `obscured`).
  - With `textSize` 24 the strip is gone and the name is cut to "Has…" (`ts24-studio-top-320.png`).
- Who it hurts: phone visitors (a cut word looks broken), and keyboard users whose focus is hidden.
- Suggested fix: hide the strip below a minimum width and leave the menu button (the sheet already lists every section).

### Classic phone menu button: no expanded state, name stays "Open Menu", Escape does not close it

- Severity: low
- Where: `packages/themes/src/classic/top-nav.tsx:65-73`: a disclosure button with no `aria-expanded` and no `aria-controls`.
- Proof: `SCRATCH/a11y/menu.mjs`. After Enter, the menu shows (`menu-classic-open.png`), but the button reports `aria-expanded=null` and its name stays "Open Menu" while the icon turns into X. After Escape, nothing changes.
- Who it hurts: screen reader users (they are not told the menu opened) and keyboard users.
- Suggested fix: add `aria-expanded={isOpen}` and `aria-controls`. Close on Escape and return focus to the button.

### Many tap targets are under the 44 × 44 goal on phones (WCAG 2.5.5 AAA goal; 2.5.8 AA is met except the finding above)

- Severity: low
- Where: every theme at 320 to 768 wide.
- Proof: counts at 390 wide, inline text links excluded (`SCRATCH/a11y/out/layout-<theme>-phone.json`, field `small44`):

  | Theme    | Under 44 px | Under 24 px on one side |
  | -------- | ----------- | ----------------------- |
  | Classic  | 74          | 14                      |
  | Terminal | 48          | 25                      |
  | Forge    | 50          | 0                       |
  | Paper    | 51          | 12                      |
  | Studio   | 30          | 6                       |

  Examples:
  - Classic: the light/dark switch is 20×20, header buttons are 32×32, socials are 36×36, project open icons are 32×32.
  - Paper: "Open command menu" is 14×44 and the X social link is 15×44.
  - Studio: footer links are 17 px high ("X" is 10×17).
  - Terminal: experience company links are 16 px high.

  Apart from the Terminal links and the section page "Home" link above, every under-24 target has 24 px spacing, so WCAG 2.2 AA passes.

- Who it hurts: phone visitors with large fingers or limited hand control.
- Suggested fix: raise the main controls first (the light/dark switch, header buttons, socials and footer links) to at least 44 px of hit area, with padding or a `::after` hit box. Leave inline text links as they are.

### Repeated link names that go to different places

- Severity: low
- Where:
  - Classic, Terminal and Forge home: "Acme Labs" and "Initech Studio" each lead to 2 targets (the About line's in-page link and the experience entry's company site).
  - Studio home: "Northwind (opens in a new tab)" leads to 2 targets.
  - Section page and blog list: "Home" leads to 2 targets (the avatar and the back link).
- Proof: `SCRATCH/a11y/out/nm.json`, field `dup`. "View all" and host-name links ("example.com") are not repeated: each has its own name, or appears once per page.
- Who it hurts: screen reader users who list the links on a page.
- Suggested fix: name the back link "Back to home" or point it at the same place, and give the About line's links a different name or a description.

## Not run or partly run

### Firefox smoke not run: the installed Firefox does not start

- Severity: low (a test gap, not a product bug). The lead expected Firefox to be installed: it is on disk, but broken.
- Where: `SCRATCH/localappdata/ms-playwright/firefox-1572/firefox/firefox.exe`
- Proof:
  - Playwright fails with `browserType.launch: spawn UNKNOWN`.
  - PowerShell `Start-Process … --version` gives: "The application has failed to start because its side-by-side configuration is incorrect."
  - Git Bash gives `Permission denied`.
  - The install (firefox-1572) also does not match Playwright 1.65.
- Who it hurts: contributors (nobody has checked Firefox in this run).
- Suggested fix: reinstall with `pnpm exec playwright install firefox` (that is a download, so the lead decides), then run `BR=firefox node SCRATCH/a11y/browsers.mjs`.

### WebKit smoke ran on an older WebKit build

- Playwright 1.65 expects `webkit-2388`, which is not installed. I ran `webkit-2359` through `executablePath`. Every page passed (see below), but treat it as a smoke check only.

## Checked and fine

- **No sideways scroll:** none at 320, 375, 390, 768, 1024, 1440 and 1920, in all 5 themes, in light, dark, and light OS with the page toggled to dark (105 page loads, `out/layout.log`). WebKit was also checked at 390 and 1440.
- **Light, dark and system:** the demo config uses `look.mode: system`.
  - The OS colour scheme was emulated as light and dark, and the toggle was clicked to override the OS. The toggle changes the mode in Chromium and WebKit on all 5 themes and on `full`'s ar, blog post and projects pages (`out/browsers.log`).
  - No console errors in any run.
- **Contrast:**
  - axe could not judge most text: every theme has 239 to 337 `color-contrast` "incomplete" nodes. The reasons are "background colour could not be determined due to a pseudo element", "…a background gradient" and, in Studio, "…overlapped by another element". These are the page wash, the frame and the grid layers.
  - Hiding the two fixed canvases did not change this (`SCRATCH/a11y/cc.mjs`).
  - So I measured from pixels instead (`SCRATCH/a11y/px.mjs`): the background is the most common colour in each text box of a full-page screenshot, and the text colour is the computed one, blended.
    - Result: 0 text below 4.5:1 (3:1 for large text) in all 5 themes, light and dark, at 1440 and 390, out of 220 to 310 texts a page.
    - Text over pictures or busy backgrounds is skipped: about 60 to 80 texts a page on Classic, 0 on Studio.
    - A self-test with an injected grey line (3.3 to 3.9:1) was flagged in every run, so the check works.
  - Dark runs were really dark: `<html>` had the class `dark` in every dark run (`cc.mjs` prints `html=dark`).
  - axe also reports 0 `color-contrast` violations at text size 24.
- **axe beyond Label in Name and target size:** no other serious or critical violations. Pages checked:
  - home, blog post and 404 in all 5 themes
  - the section page `/projects/` in all 5 themes (the `-big` builds) and in `full`
  - `full`'s `/ar/` (rtl), `/es/` and `/blog/`
- **Skip link:** in every theme it is the first Tab stop, is visible with a ring (`kbd-skip-*.png`), moves to `#main`, and the next Tab lands inside `<main>`.
- **Focus visible:** every Tab stop in all 5 themes, desktop and phone, changes its outline, shadow, colour or border against its resting look. There are 0 stops without a change (`out/keyboard-*-big.json`, `noRing`).
- **Focus stops off screen at the default size, other cases:**
  - Terminal nav links at the strip's edge are half under the strip's own fade.
  - Classic "Route Planner" was once found focused below the viewport, not scrolled into view (1056 px in a 900 px viewport, `obscured-classic-1440-2.png`). It happened in 2 runs, but its cause is not clear (an opening project row). Left as a note, not a finding.
- **No focus trap:** in every theme the Tab walk wraps back to the start, and the cap of 400 stops was never hit. The only controls Tab does not reach are the extra palette radios (arrow keys move inside a radio group, which is correct) and Terminal's project links inside closed `<details>` (correct).
- **Dialogs:**
  - Search (Ctrl K) opens and Escape closes it in all themes.
  - Lightbox: on Enter, focus stays inside (Tab cycles Next, Close, Previous), the arrow keys work, Escape closes it, and focus goes back to the picture that opened it, in all 5 themes (`lightbox-*.png`).
  - The Studio phone sheet ("Sections") closes on Escape.
- **Buttons, links and pictures without a name:** none. Every visible `a[href]` and `button` has a name; axe found no `button-name`, `link-name` or `image-alt` violation.
- **Reduced motion:** no CSS or Web Animations left running, at every scroll position, in all 5 themes. The one exception is the 300 ms fade of the rotating headline (finding above).
  - No `requestAnimationFrame` loop runs.
  - No element with text stays at opacity 0.
  - A control run without reduced motion sees 6 to 7 animations and a 60 fps loop on Classic, so the check works.
- **`look.motion: none`:**
  - Every visible section was screenshotted twice, 1.2 s apart (`SCRATCH/a11y/move.mjs`), for all 5 `-big` builds at 1440, and for Forge and Classic at 390. Only Classic `#clients` (the globe) changes.
  - Studio `#contact` changed once. A re-check with 4 frames (`diff.mjs`) found 0 changed pixels, so it was a scroll settling.
  - Forge's `requestAnimationFrame` count (6 to 7 per 300 ms, read just after a scroll in `nm.json`) is scroll-handler work. It does not continue: `raf.mjs` finds no loop after 400 ms, and no pixel changes.
  - Nothing stays hidden at opacity 0.
  - The rotating headline is a separate finding: it is not a CSS animation, so this diff does not catch it.
- **Zoom 200 % (a 640 px wide viewport):** no sideways scroll and no clipped text in any theme, light and dark (`out/layout-640.log`). Text size 24 at 640 and at 1440 is clean too.
- **Overlap check:** every flagged pair was checked by screenshot. All were false positives:
  - inline text that wraps (Paper clients, Terminal experience)
  - sideways-scrolling nav strips (Terminal)
  - rows inside collapsed accordions (Classic projects)
  - sticky headers in element screenshots
  - Real problems found that way are listed above (Studio strip, `textSize` 24).
- **Text cut off at the default text size:** none. The only clipped text is the Terminal activity grid at 320, where the oldest weeks of the heat map are cut off by its grid box (`overflow: hidden`). Low impact: the newest weeks show.
