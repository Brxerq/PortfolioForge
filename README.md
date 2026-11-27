<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="docs/images/portfolioforge-logo-light.png" width="460">
</picture>

**Your own portfolio site, from one config file. Free, open source and private.**<br>
Build it in a builder on your computer, or let an AI agent write it. Host the static site anywhere.

**English** · [简体中文](docs/i18n/README.zh-Hans.md) · [繁體中文](docs/i18n/README.zh-Hant.md) · [日本語](docs/i18n/README.ja.md) · [한국어](docs/i18n/README.ko.md) · [Español](docs/i18n/README.es.md) · [Português](docs/i18n/README.pt.md) · [Français](docs/i18n/README.fr.md) · [Deutsch](docs/i18n/README.de.md) · [Русский](docs/i18n/README.ru.md) · [العربية](docs/i18n/README.ar.md)

[Quick start](#quick-start) · [Themes](#themes) · [GitHub README](#github-profile-readme) · [Make your site](#make-your-site) · [Features](#features) · [Deploy](#put-it-online) · [Privacy](#privacy) · [Help](#help) · [Contributing](#contributing)

[![CI](../../actions/workflows/ci.yml/badge.svg?branch=main)](../../actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#quick-start)
[![Themes: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Languages: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![No tracking](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)
</div>

PortfolioForge turns one JSON file, `apps/site/portfolio.config.json`, into a static portfolio site. You fill that file in a builder that runs on your computer, by hand, or through a coding agent such as Claude Code or Codex. Then you build the site and host the files.

It fits you if you want a portfolio you own: plain files, no account, no server and no database. There is no hosted version. You run it from a copy of this repo, so you need Node.js on your computer.

![The builder: sections on the left, live preview in the middle, the Profile form on the right](docs/images/screenshots/builder.png)

## Themes

|                                                         Classic                                                         |                                                        Terminal                                                        |
| :---------------------------------------------------------------------------------------------------------------------: | :--------------------------------------------------------------------------------------------------------------------: |
|          ![Classic theme, dark mode, with the football game in the hero](docs/images/screenshots/classic.png)           | ![Terminal theme, Phosphor palette, dark mode, with the runner game in the hero](docs/images/screenshots/terminal.png) |
|                                                      **Midnight**                                                       |                                                       **Paper**                                                        |
|     ![Midnight theme, Ember palette, dark mode, with the Crimson rooftops scene](docs/images/screenshots/forge.png)     |         ![Paper theme, Ivory palette, light mode, with the Ink ronin scene](docs/images/screenshots/paper.png)         |
|                                                       **Studio**                                                        |                                                                                                                        |
| ![Studio theme, Poster palette, light mode, with the Poster chase game in the hero](docs/images/screenshots/studio.png) |                                                                                                                        |

Every screenshot shows the demo person, Hassaan. In the config, Midnight has the id `forge`. The hero can open with a small game (Classic, Terminal and Studio here) or a panoramic scene (Midnight and Paper here).

## GitHub profile README

The builder can also write a README for your GitHub profile. It is Markdown for your bio and links, plus SVG cards in your site's theme: a header, skills, numbers, jobs, projects, and schools and certificates. The header card shows your hero's scene. Without a scene, it shows a short loop of your hero's game.

|                                                                                                                          Game header                                                                                                                           |                                                                                                                     Scene header                                                                                                                      |
| :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: |
| <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/github-readme/classic-football-dark.svg"><img alt="Classic header card: a pixel football match over the name" src="docs/images/github-readme/classic-football-light.svg"></picture>  | <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/github-readme/forge-scene-dark.svg"><img alt="Midnight header card: a red-lit city at night over the name" src="docs/images/github-readme/forge-scene-light.svg"></picture> |
| <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/github-readme/terminal-snake-dark.svg"><img alt="Terminal header card: a snake game over a prompt with the name" src="docs/images/github-readme/terminal-snake-light.svg"></picture> |      <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/github-readme/paper-scene-dark.svg"><img alt="Paper header card: an ink landscape over the name" src="docs/images/github-readme/paper-scene-light.svg"></picture>      |

- Each card has a light and a dark file. GitHub shows the one that matches the visitor's theme.
- The cards move with CSS only: no scripts and no outside links. Each file is under 300 KB. Motion stops for visitors who ask for reduced motion.
- Turn each card on or off and put them in any order. Add your own text blocks, or edit the Markdown by hand.
- A card can say other things than your site, and the README can have its own design. The site never reads the README settings.

To make it, press **Export** in the builder, then **GitHub README**. It writes `README.md` and the cards to `github-profile/` in the export folder. Put those files in a repo with the same name as your GitHub user name.

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/github-readme/profile-example-dark.png"><img alt="The top of a real GitHub profile with a PortfolioForge README: the football game header card over the name" src="docs/images/github-readme/profile-example-light.png"></picture>

A real profile made with PortfolioForge: [open it on GitHub][profile-example].

[profile-example]: https://github.com/Brxerq

## Quick start

You need Node.js 22.12 or newer. PortfolioForge uses pnpm 12.5.1.

**Without a terminal**

1. On this page, click **Code**, then **Download ZIP**, and unzip it.
2. Double-click the start file in the folder: `start-windows.bat`, `start-mac.command` or `start-linux.sh`.

The start file checks Node.js. If pnpm is missing, it installs pnpm for the whole computer and says so first. The first run installs the dependencies and takes a few minutes. Then your browser opens the builder. If something fails, read [Start without coding](docs/start-without-coding.md).

**With a terminal**

To get pnpm, run `corepack enable` if your Node.js includes Corepack, or `npm install -g pnpm@12.5.1`. Then clone this repo and run this in its folder:

```bash
pnpm install
pnpm dev:builder
```

Open `http://127.0.0.1:3200`. The first open can take up to a minute while the builder compiles. The tab stays blank until then.

## Make your site

There are three ways to edit the config. You can mix them.

**In the builder.** A short welcome asks for your name and headline, then a theme. You can skip each step. After that you edit each section in a form and see the page change beside it.

- The builder keeps your draft in the browser. Press "Save to site" to write it to the config.
- Press "Load from site" to read the config again after you or an agent changed the file.

**With a coding agent.** Open the repo in Claude Code or Codex and ask it to build your portfolio. [AGENTS.md](AGENTS.md) tells the agent what to ask you, which file to edit and how to check it.

**By hand.** Edit `apps/site/portfolio.config.json`.

- Every field and its allowed values are in `packages/schema/portfolio.config.schema.json`. That file is generated from `packages/schema/src/config.ts`.
- `pnpm validate` checks the file. It lists each problem with its path and the allowed values.
- `pnpm format:config` writes the file in its standard layout.

To see the site itself, as a visitor gets it, run `pnpm dev` and open `http://127.0.0.1:3100`.

## Features

[AGENTS.md](AGENTS.md) describes every option in full. In short:

- **Look.** Each of the 5 themes has its own palettes, fonts and section layouts, in light and dark mode. You can use two colours of your own instead of a palette: the theme keeps text readable (WCAG AA). You can let visitors switch to up to 3 other themes.
- **Sections.** 22 kinds: hero, about, socials, experience, projects, skills, education, activity, testimonials, clients, open source, showcase, writing, services, stats, certificates, contact, custom, gallery, highlights, blog and video. Add, hide and reorder them as you like.
- **Blog.** Posts live on the site itself. Each post has its own page, and `/blog/` lists them, newest first.
- **Hero.** A panoramic scene, or up to 4 of the 9 small games as tabs. A game loads only when a visitor presses Play.
- **Languages.** The builder and the page's own words (nav, section names, game bar) come in 11 languages: English, Arabic, Spanish, French, German, Portuguese, Russian, Japanese, Korean, Simplified Chinese and Traditional Chinese. A right-to-left language sets the page direction. A site can add up to 7 more languages, each as its own page at `/<language>/`, with a language menu for visitors.
- **Pictures and video.** The builder re-encodes an uploaded photo to WebP, removes its camera data and offers a crop. "Get logo" fetches a company's icon, and "Get screenshot" takes a picture of a project's live page. A gallery, a project and the video section also take an MP4.
- **Contact.** A form that posts to a form service you choose, or opens the visitor's email program. You can add a CV download.
- **Score.** A number from 0 to 100 for content, SEO, accessibility and design, from checks that run on your computer. Each suggestion opens its field.
- **Search and sharing.** The build writes `robots.txt`, a web manifest, a favicon, a 404 page, and `sitemap.xml` when `site.url` is set. The page has a print style. The builder makes a favicon and a share image from your initials and theme colours.
- **AI helper.** Optional, and only in the builder. "Fill from my CV" builds the page from a PDF, Word, `.txt` or `.md` file. "Edit with AI" changes one part, or one list item. "Translate" translates every text of the page. You see each change before you accept it.
- **Export.** The Export button writes a ready-to-host folder or zip. It can also write a [GitHub profile README](#github-profile-readme).

Motion stops for visitors who ask for reduced motion.

## Put it online

The build makes plain static files, so any static host works. GitHub Pages is free and this repo has a workflow for it, `.github/workflows/pages.yml`. It builds and deploys the site on each push to `main`.

1. Press "Save to site" in the builder.
2. Put the repo on your own GitHub account: fork it, or push your copy to a new repo.
3. In the repo, open **Settings**, then **Pages**, and set **Source** to **GitHub Actions**. In a fork, also turn workflows on in the **Actions** tab.
4. Push to `main` and wait for the run to turn green. The run's page shows your site's address.
5. Put that address in `site.url` in the config and push again. The sitemap and share previews need it.

[Deploy to GitHub Pages](docs/deploy-github-pages.md) has the details, a custom domain and what to do when a run fails.

**Without a build step.** Set `site.url` first, then press Export in the builder. The export builds the site for the path of that address. The folder it writes is a ready repo with the built site, a Pages workflow and `DEPLOY.md`, which lists the steps.

**On another host.** Run `pnpm build:site` and upload `apps/site/out`. The site builds for the root of a domain. For a sub-path, set `PAGES_BASE_PATH` to it, for example `PAGES_BASE_PATH=my-repo`.

## Privacy

**Your site.** No analytics and no third-party requests, with two exceptions that you choose:

- The contact form, when you set `form.action`: one POST to that address when a visitor presses Send.
- A YouTube or Vimeo video, when you add one: the player loads only after a visitor presses Play.

**The builder.** It runs on your computer and listens on `127.0.0.1` only, so other computers on the network cannot reach it. It contacts another site only when you press a button:

- "Get logo": the company site you typed.
- "Get screenshot": the project link you typed, and what that page loads.
- "Get from GitHub": github.com, with the user name you typed.
- An AI button: the provider you connected. The line under the button says what is sent.

**AI.** The built site never calls an AI. In the builder you can connect one in two ways:

- Your own `claude` (Claude Code) or `codex` (experimental) program. It runs under your own login and plan. Whether your plan allows use from another app is the provider's rule: check its terms.
- An API key for Anthropic, OpenAI, Gemini or an OpenAI-compatible host. The key is saved in `.portfolioforge.local.json` in the repo root (gitignored), never in the browser or the site.

[SECURITY.md](SECURITY.md) says how the two programs are locked down and what is not yet checked by hand.

**Next.js telemetry.** Next.js runs the builder and the dev server, and can send anonymous usage data to Vercel. This repo turns that off in the start files and in both builds. One case is left: `pnpm dev` or `pnpm dev:builder` typed in a terminal may still send usage data. [SECURITY.md](SECURITY.md) has the command that turns that off too. The built site holds no telemetry.

## Help

- A bug or an idea: [open an issue](../../issues/new/choose).
- A question: [Discussions](../../discussions).
- A security problem: do not open an issue. Follow [SECURITY.md](SECURITY.md).
- More guides and reference: the [docs index](docs/README.md).

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md) first. CONTRIBUTING.md lists the checks every change must pass. [AGENTS.md](AGENTS.md) has step-by-step recipes for a new section kind, variant, theme, built-in picture or game. Planned work is in the [roadmap](docs/ROADMAP.md), and changes are in the [changelog](CHANGELOG.md).

<details>
<summary>Repo layout</summary>

- `apps/site`: the site, built from the config.
- `apps/builder`: the local builder.
- `packages/schema`: the config schema and its JSON Schema.
- `packages/sections`: one folder per section kind.
- `packages/themes`: the themes and their palettes.
- `packages/engine`: renders a config into a page, and the built-in pictures.
- `packages/decor`: frame, grid and other page decoration.
- `packages/ui`: form controls for the builder.
- `packages/export`: the export's extra files and the GitHub profile README.
- `packages/demo-data`: the demo person, Hassaan.

</details>

## Licence

[MIT](LICENSE). Fonts and artwork have their own entries in [docs/assets.md](docs/assets.md).
