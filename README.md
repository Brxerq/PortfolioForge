<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="docs/images/portfolioforge-logo-light.png" width="460">
</picture>

**Your own portfolio site, from one config file. Free, open source and private.**<br>
Build it in a builder on your computer, or let an AI agent write it. Host the static site anywhere.

**English** · [简体中文](docs/i18n/README.zh-Hans.md) · [繁體中文](docs/i18n/README.zh-Hant.md) · [日本語](docs/i18n/README.ja.md) · [한국어](docs/i18n/README.ko.md) · [Español](docs/i18n/README.es.md) · [Português](docs/i18n/README.pt.md) · [Français](docs/i18n/README.fr.md) · [Deutsch](docs/i18n/README.de.md) · [Русский](docs/i18n/README.ru.md) · [العربية](docs/i18n/README.ar.md)

[Live example][live-example] · [Themes](#themes) · [Quick start](#quick-start) · [Put it online](#put-it-online) · [GitHub README](#github-profile-readme) · [Features](#features) · [Privacy](#privacy) · [Help](#help-and-contributing)

[![CI](../../actions/workflows/ci.yml/badge.svg?branch=main)](../../actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#quick-start)
[![Themes: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Languages: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![No tracking](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)
</div>

PortfolioForge makes your portfolio website from one file. Edit it in a builder on your computer, export it, and put it online for free. No account, no server, no tracking.

**See a real one:** [open a live portfolio made with PortfolioForge][live-example].

[live-example]: https://hassaan.space

![The builder: sections on the left, live preview in the middle, the Profile form on the right](docs/images/screenshots/builder.png)

## Themes

|                                                         Classic                                                         |                                                        Terminal                                                        |
| :---------------------------------------------------------------------------------------------------------------------: | :--------------------------------------------------------------------------------------------------------------------: |
|          ![Classic theme, dark mode, with the football game in the hero](docs/images/screenshots/classic.png)           | ![Terminal theme, Phosphor palette, dark mode, with the runner game in the hero](docs/images/screenshots/terminal.png) |
|                                                      **Midnight**                                                       |                                                       **Paper**                                                        |
|     ![Midnight theme, Ember palette, dark mode, with the Crimson rooftops scene](docs/images/screenshots/forge.png)     |         ![Paper theme, Ivory palette, light mode, with the Ink ronin scene](docs/images/screenshots/paper.png)         |
|                                                       **Studio**                                                        |                                                                                                                        |
| ![Studio theme, Poster palette, light mode, with the Poster chase game in the hero](docs/images/screenshots/studio.png) |                                                                                                                        |

The hero opens with a small game you can play (Classic, Terminal, Studio) or a panoramic scene (Midnight, Paper). Every screenshot shows the demo person, Hassaan.

## Quick start

You need [Node.js](https://nodejs.org) 22.12 or newer.

**Without a terminal:** click **Code**, then **Download ZIP**, and unzip it. Double-click `start-windows.bat`, `start-mac.command` or `start-linux.sh`. The first run takes a few minutes, then the builder opens in your browser. Problems? Read [Start without coding](docs/start-without-coding.md).

**With a terminal:** clone this repo, then run:

```bash
corepack enable   # or: npm install -g pnpm@12.5.1
pnpm install
pnpm dev:builder
```

Open `http://127.0.0.1:3200`. The first load can take up to a minute.

To see the finished site as a visitor sees it, run `pnpm dev` and open `http://127.0.0.1:3100`.

In the builder, fill in each section and watch the page change beside it. You can also ask a coding agent such as Claude Code or Codex to build it: [AGENTS.md](AGENTS.md) tells it what to do.

## Put it online

Press **Export** in the builder. You get a folder that is a finished site: plain files, no build step. Put it on any of these, free:

- **GitHub Pages.** Upload the folder to a new public GitHub repo. In **Settings**, **Pages**, set **Source** to **GitHub Actions**. The workflow in the folder puts the site live, and each push updates it.
- **Vercel.** Put the folder in a GitHub repo. In Vercel, click **Add New**, **Project**, and import it. Keep the preset **Other**, with no build command, and click **Deploy**.
- **Vercel, from this repo.** [![Deploy with Vercel](https://vercel.com/button)][vercel-deploy] copies PortfolioForge to a new repo on your GitHub and builds the demo site there (`vercel.json`). Then change `apps/site/portfolio.config.json` in your copy, and each push updates the site.

[vercel-deploy]: https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FBrxerq%2FPortfolioForge

- **Netlify or Cloudflare Pages.** Drop the folder on their upload page.

Before you export, set your site's address in the builder (Site, Web address): the build is made for that address. `DEPLOY.md` in the folder has every step. More in [Deploy to GitHub Pages](docs/deploy-github-pages.md).

## GitHub profile README

The export can also make a README for your GitHub profile, with moving cards in your site's theme. The header card shows your hero's game or scene.

|                                                                                                                          Game header                                                                                                                           |                                                                                                                     Scene header                                                                                                                      |
| :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: |
| <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/github-readme/classic-football-dark.svg"><img alt="Classic header card: a pixel football match over the name" src="docs/images/github-readme/classic-football-light.svg"></picture>  | <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/github-readme/forge-scene-dark.svg"><img alt="Midnight header card: a red-lit city at night over the name" src="docs/images/github-readme/forge-scene-light.svg"></picture> |
| <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/github-readme/terminal-snake-dark.svg"><img alt="Terminal header card: a snake game over a prompt with the name" src="docs/images/github-readme/terminal-snake-light.svg"></picture> |      <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/github-readme/paper-scene-dark.svg"><img alt="Paper header card: an ink landscape over the name" src="docs/images/github-readme/paper-scene-light.svg"></picture>      |

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/github-readme/profile-example-dark.png"><img alt="The top of a real GitHub profile with a PortfolioForge README: the football game header card over the name" src="docs/images/github-readme/profile-example-light.png"></picture>

A real profile made with PortfolioForge: [open it on GitHub][profile-example].

[profile-example]: https://github.com/Brxerq

## Features

- **5 themes** with their own palettes, fonts and layouts, in light and dark. Or use two colours of your own.
- **22 section kinds**, from projects and experience to a blog, a gallery and a video.
- **9 small games** for the hero, or 16 panoramic scenes.
- **11 languages** for the builder and the page, right-to-left too. A site can add up to 7 more.
- **Your own pictures**: cropped, made smaller and cleaned of camera data in the builder.
- **A score** from 0 to 100 for content, SEO, accessibility and design, with fixes.
- **Optional AI**: fill the page from your CV, edit any part, or translate the site. You see each change before you accept it.
- **SEO files** made for you: sitemap, favicon, share image, 404 page.

Every option is in [AGENTS.md](AGENTS.md).

## Privacy

- **The site** has no analytics and calls no other site, except a contact form service or a YouTube or Vimeo video that you add yourself.
- **The builder** runs only on your computer. It contacts another site only when you press a button for it, such as "Get logo".
- **AI is optional.** Use your own `claude` or `codex` program, or an API key. The key stays on your computer, never in the site.

Details in [SECURITY.md](SECURITY.md).

## Help and contributing

- A bug or an idea: [open an issue](../../issues/new/choose). A question: [Discussions](../../discussions).
- A security problem: follow [SECURITY.md](SECURITY.md), not an issue.
- To contribute, read [CONTRIBUTING.md](CONTRIBUTING.md). All docs are in the [docs index](docs/README.md).

## Licence

[MIT](LICENSE). Fonts and artwork: [docs/assets.md](docs/assets.md).
