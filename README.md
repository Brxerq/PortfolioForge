<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="docs/portfolioforge-logo-light.png" width="460">
</picture>

**Your own portfolio site, from one config file. Free, open source and private.**<br>
Build it in a builder on your computer, or let an AI agent write it. Host the static site anywhere.

**English** · [简体中文](README.zh-Hans.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português](README.pt.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [العربية](README.ar.md)

[Quick start](#quick-start) · [Themes](#themes) · [Features](#features) · [Privacy](#privacy) · [Deploy](#build-and-deploy) · [Help](#help) · [Contributing](#contributing)

[![CI](../../actions/workflows/ci.yml/badge.svg?branch=main)](../../actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#quick-start)
[![Themes: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Languages: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![No tracking](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)
</div>

![The builder: sections on the left, live preview in the middle, the Profile form on the right](docs/screenshots/builder.png)

## Why PortfolioForge

- **One file is the whole site.** Everything lives in `apps/site/portfolio.config.json`. `pnpm validate` checks it and names every problem.
- **A builder on your computer.** Live preview, undo, drag to reorder, your own pictures, and a score with suggestions you can fix.
- **5 themes, 22 section kinds.** Classic, Terminal, Midnight, Paper and Studio, each with its own palettes, fonts and layouts, in light and dark.
- **11 languages.** The builder and the page words come in 11 languages, right to left included. A site can add up to 7 more languages of its own.
- **AI if you want it.** Fill the page from your CV, edit any part with AI, or translate the whole site. Use your own `claude` or `codex` program, or an API key. The built site never calls an AI.
- **No tracking, no account, no bill.** The site is static, with no analytics. GitHub Pages hosts it for free.
- **Extras.** 9 playable hero games, a blog with its own pages, galleries, an intro video, and a GitHub profile README with cards in your theme.

## Themes

|                                 Classic                                  |                                   Terminal                                    |
| :----------------------------------------------------------------------: | :---------------------------------------------------------------------------: |
|        ![Classic theme, dark mode](docs/screenshots/classic.png)         | ![Terminal theme, Phosphor palette, dark mode](docs/screenshots/terminal.png) |
|                               **Midnight**                               |                                   **Paper**                                   |
| ![Midnight theme, Ember palette, dark mode](docs/screenshots/forge.png)  |     ![Paper theme, Ivory palette, light mode](docs/screenshots/paper.png)     |
|                                **Studio**                                |                                                                               |
| ![Studio theme, Poster palette, light mode](docs/screenshots/studio.png) |                                                                               |

You can let visitors switch to up to 3 other themes, and between light and dark. Every screenshot shows the demo person, Hassaan.

## Quick start

You need Node 22.12 or newer and pnpm 12.5.1. To get pnpm, run `corepack enable` if your Node includes Corepack, or `npm install -g pnpm@12.5.1`.

1. Clone or download this repo.
2. In its folder, run:

   ```bash
   pnpm install
   pnpm dev:builder
   ```

3. Open `http://127.0.0.1:3200` in your browser. The first open can take up to a minute while the builder compiles; the tab stays blank until then.
4. A short welcome asks for your name and headline (or your CV, with an AI connected), then a theme. You can skip each step.
5. Press "Save to site" to write your page to the config. "Load from site" reads the file again after you edit it by hand.

To see the site itself, run `pnpm dev` and open `http://127.0.0.1:3100`. No coding? Read [Start without coding](docs/start-without-coding.md).

## Features

**Build**

- Start from your name and headline, then pick a theme.
- Edit every section with a live preview. Upload your own pictures (with a crop) and videos.
- Get company logos and project screenshots with one button.
- Make a favicon and a share image from your initials and theme colours.
- Add up to 4 games to the hero as tabs, and pick a light and dark switch effect.

**Check**

- A score from 0 to 100 for content, SEO, accessibility and design, with a fix for each suggestion.
- A list of what your page still lacks.

**With an AI (optional)**

- Fill the whole page from your CV (PDF, Word, `.txt` or `.md`).
- Edit with AI on any part, or on one list item.
- Translate the whole site into another language.
- You see each change first, and you accept or reject it.

**Languages**

- Use the builder in English, Arabic, Spanish, French, German, Portuguese, Russian, Japanese, Korean, Simplified Chinese or Traditional Chinese.
- Set the site's own language. Arabic, Urdu, Persian and Hebrew read right to left.

**Publish**

- Export a ready-to-host folder or zip with `DEPLOY.md` and a GitHub Pages workflow.
- Export a GitHub profile README with picture cards in your theme.

## Privacy

**Your site.** No analytics and no third-party requests, with two exceptions that you choose:

- The contact form, when you set `form.action`: one POST to that address when a visitor presses Send.
- A YouTube or Vimeo video, when you add one: the player loads only after a visitor presses Play.

**The builder.** It runs on your computer and listens on `127.0.0.1` only. It contacts another site only when you press a button:

- "Get logo": the company site you typed.
- "Get screenshot": the project link you typed, and what that page loads.
- "Get from GitHub": github.com, with the user name you typed.
- An AI button: the provider you connected. The line under the button says what is sent.

**AI.** It is optional, and the built site never calls an AI. You can connect one in two ways:

- Your own `claude` (Claude Code) or `codex` (experimental) program. It runs under your own login and plan. Whether your plan allows use from another app is the provider's rule: check its terms.
- An API key for Anthropic, OpenAI, Gemini or an OpenAI-compatible host. The key is saved in `.portfolioforge.local.json` in the repo root (gitignored), never in the browser or the site.

[SECURITY.md](SECURITY.md) says how the two programs are locked down and what is not yet checked by hand.

**Next.js telemetry.** Next.js runs the builder and the dev server, and can send anonymous usage data. This repo turns that off, with one case left: `pnpm dev` or `pnpm dev:builder` typed in a terminal may still send usage data. [SECURITY.md](SECURITY.md) has the command that turns that off too.

## Other ways to edit

**With an AI agent.** Ask Claude Code or Codex to build your portfolio. [AGENTS.md](AGENTS.md) tells it what to ask you and how to edit and check the config.

**By hand.** Edit `apps/site/portfolio.config.json`.

- Every field and its allowed values: `packages/schema/portfolio.config.schema.json` (generated) and `packages/schema/src/config.ts`.
- Check the file: `pnpm validate`. It names the path of each problem and the allowed values.
- Tidy the file: `pnpm format:config`.

## Build and deploy

```bash
pnpm build:site
```

The static site is in `apps/site/out`. To put it online for free, see [Deploy to GitHub Pages](docs/deploy-github-pages.md), or press Export in the builder.

## Help

- A bug or an idea: [open an issue](../../issues/new/choose).
- A question: [Discussions](../../discussions).
- A security problem: do not open an issue. Follow [SECURITY.md](SECURITY.md).

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md). Planned work is in the [roadmap](docs/ROADMAP.md), and changes are in the [changelog](CHANGELOG.md).

<details>
<summary>Repo layout</summary>

- `apps/site`: the site, built from the config.
- `apps/builder`: the local builder.
- `packages/schema`: the config schema and its JSON Schema.
- `packages/sections`: one folder per section kind.
- `packages/themes`: themes and palettes: Classic, Terminal, Midnight (id `forge`), Paper and Studio.
- `packages/engine`: renders a config into a page, and the built-in pictures.
- `packages/decor`: frame, grid and other page decoration.
- `packages/ui`: form controls for the builder.
- `packages/export`: the export's extra files and the GitHub profile README.
- `packages/demo-data`: the demo person, Hassaan.

</details>

## Licence

[MIT](LICENSE). Fonts and artwork have their own entries in [docs/assets.md](docs/assets.md).
