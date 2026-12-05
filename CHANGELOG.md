# Changelog

All notable changes to PortfolioForge are written here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## Versions

The first release is `0.1.0`.

From `0.1.0`, versions follow [Semantic Versioning](https://semver.org/). The public interface is the config file (`apps/site/portfolio.config.json` and its schema) and the root `pnpm` scripts. While the version is below `1.0.0`, a minor version (`0.2.0`) may hold a breaking change, and the changelog will say so under "Changed" or "Removed"; a patch version (`0.1.1`) holds fixes only. Config changes are additive: an older config file still loads, and the schema version inside the file (`schemaVersion`) rises on its own count, apart from the release version.

## [Unreleased]

### Added

- The search (Ctrl+K) lists the page's other themes when `look.visitorThemes` is set, so a visitor can switch themes and come back by keyboard. Each theme also matches its id ("forge" finds Midnight).
- A small "Built with PortfolioForge" link after the footer's © line in every theme, in the page's language, linking to the repo. `site.credit: false` (the Site step's switch) leaves it out. Schema version 34.
- Publish to Vercel in the builder's Export dialog: with the person's own Vercel key (no Vercel program, Git or GitHub), it makes the project, sets the site address, builds and uploads only the site files.
- Publish to GitHub Pages in the builder's Export dialog: with the person's own `gh` signed in, it sets the site address, builds, makes a public repo, turns Pages on and pushes the site.
- Light and dark PortfolioForge logos for the project README and a matching favicon. The builder shows the PortfolioForge mark in its top bar and uses the favicon.
- `DEPLOY.md` in an export now has steps for Vercel.
- Football, volleyball and cricket on a phone: round touch buttons (arrows for the left thumb, the actions for the right thumb with the main one big in the corner), a press goes to the nearest button and a thumb can slide.
- Football, volleyball and cricket work as in the maintainer's own games: Play pops the game out over the dimmed page (Close, Esc or a press outside pauses it), a Full screen icon while out, and the computer plays a demo match before Play.
- Match settings for football, volleyball and cricket (a gear between matches): difficulty, match length, Sound, the touch buttons' size, opacity and height, and football's keys, kept in that browser only.
- Football, volleyball and cricket: per-hit sounds, pointer and swipe controls, a golden goal and a low-time flash on the scoreboard; cricket shows the runs needed and each over's balls.
- Football, volleyball and cricket keep the look of their pixel art in every theme: a dark panel, white touch buttons with an amber main button, and a near-black full screen.

### Changed

- The README, CONTRIBUTING and Code of Conduct are clearer: requirements, step-by-step setup, one-click publish, an FAQ, troubleshooting, a repo map and how conduct reports are handled.
- Studio and Paper are rebuilt to their reference design: new sections and front page, the reference look when a visitor or the builder switches to them, share images in the theme's colours, and better phone layout and spacing.
- Launch audit fixes: accessibility, privacy of uploads, page speed and builder saves, and the docs now match what the code does.
- Volleyball's Set button dives while you run; the separate Dive button is gone. Shorter touch hints in all 11 languages.
- The repo's own GitHub Pages workflow sets up pnpm and Node only when Pages is on, so the run no longer fails on the pnpm cache step.
- The Studio hero game Poster puzzle is replaced by Poster chase: steer a stamp through a maze, eat the dots and keep away from three erasers. A page that had the puzzle opens with the chase.

## [0.1.0] - 2026-11-23

### Added

- A static portfolio site built from one config file, checked by `pnpm validate`.
- A local builder with a live preview, undo, picture upload with crop, video upload, a score with fixes, and a welcome wizard.
- Five themes, each with its own palettes, fonts and section layouts: Classic, Terminal, Midnight, Paper and Studio. Light and dark mode, own colours, and a theme switch for visitors.
- 22 section kinds, among them hero, experience, projects, skills, gallery, blog with post pages, video and a contact form.
- Hero games and panoramic hero scenes.
- A text size for the page (Design, Text): every text, button and tag scales with it.
- Site translations: up to 7 more languages, each on its own page. The page's and the builder's own words in 11 languages, with right-to-left support.
- An optional AI helper in the builder, with your own `claude` or `codex` program or an API key: Edit with AI, Fill from my CV, Translate, and Review with AI. Every change is shown before Accept.
- Get logo, Get screenshot and Get from GitHub in the builder.
- Search and share files in the build: favicon, share image, `sitemap.xml`, `robots.txt`, a 404 page and a print style.
- Export of a ready-to-host folder or zip with a GitHub Pages workflow, and a GitHub profile README with picture cards. Its header card shows the hero's scene, or a few seconds of the hero's game, with the game's own art and real play.
- Start files for Windows, macOS and Linux for people who do not use a terminal.
- Fill from my CV leaves the CV's phone number off the page until you tick "Phone number".
