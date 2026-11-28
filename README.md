<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="docs/images/portfolioforge-logo-light.png" width="460">
</picture>

**Your own portfolio site, from one config file. Free, open source and private.**<br>
Build it in a builder on your computer, or let an AI agent write it. Put it online free with one click.

**English** · [简体中文](docs/i18n/README.zh-Hans.md) · [繁體中文](docs/i18n/README.zh-Hant.md) · [日本語](docs/i18n/README.ja.md) · [한국어](docs/i18n/README.ko.md) · [Español](docs/i18n/README.es.md) · [Português](docs/i18n/README.pt.md) · [Français](docs/i18n/README.fr.md) · [Deutsch](docs/i18n/README.de.md) · [Русский](docs/i18n/README.ru.md) · [العربية](docs/i18n/README.ar.md)

[Live example][live-example] · [Quick start](#quick-start) · [Put it online](#put-it-online) · [AI agents](#build-it-with-claude-code-or-codex) · [Features](#features) · [FAQ](#faq) · [Help](#help-and-contributing)

[![CI](../../actions/workflows/ci.yml/badge.svg?branch=main)](../../actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#requirements)
[![Themes: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Languages: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![No tracking](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)
</div>

PortfolioForge makes your portfolio website from one file. You fill in a builder that runs on your own computer, and you see the page change as you type. Then one button puts the site online for free.

- **For:** developers, designers, students and anyone who wants a personal site without paying for a site builder.
- **You get:** a fast static site (plain HTML, CSS and pictures), with SEO files, a 404 page and a GitHub profile README.
- **You do not need:** an account with us, a server, a domain or coding skills. AI is optional.

**See a real one:** [open a live portfolio made with PortfolioForge][live-example].

[live-example]: https://hassaan.space

![The builder: sections on the left, live preview in the middle, the Profile form on the right](docs/images/screenshots/builder.png)

## How it works

1. **Start the builder** on your computer. It opens in your browser.
2. **Fill in your details.** Pick a theme, add your work, projects and pictures. Everything goes into one file, `apps/site/portfolio.config.json`.
3. **Press Export, then Publish to GitHub Pages or Publish to Vercel.** Your site is online a minute or two later.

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

### Requirements

| You need                                     | For                     | Get it                                    |
| -------------------------------------------- | ----------------------- | ----------------------------------------- |
| [Node.js](https://nodejs.org) 22.12 or newer | Everything              | Install the **LTS** version               |
| [Git](https://git-scm.com)                   | Publish to GitHub Pages | Install it once                           |
| [GitHub CLI](https://cli.github.com) (`gh`)  | Publish to GitHub Pages | Install it, then run `gh auth login` once |
| A free [GitHub](https://github.com) account  | Publish to GitHub Pages | Sign up                                   |
| A free [Vercel](https://vercel.com) account  | Publish to Vercel       | Sign up, then make a key                  |

You need only Node.js to make the site. The rest is for the one-click publish: Git, the GitHub CLI and GitHub for GitHub Pages, or only a Vercel account for Vercel.

### Option 1: no terminal

1. Click the green **Code** button on this page, then **Download ZIP**.
2. Unzip it.
3. Double-click the start file for your computer: `start-windows.bat`, `start-mac.command` or `start-linux.sh`.
4. Wait. The first run installs what the builder needs and takes a few minutes.
5. The builder opens in your browser at `http://127.0.0.1:3200`. Keep the black window open while you work.

Problems? Read [Start without coding](docs/start-without-coding.md).

### Option 2: with a terminal

Clone this repo (copy its address from the green **Code** button), then run:

```bash
cd PortfolioForge
corepack enable   # or: npm install -g pnpm@12.5.1
pnpm install
pnpm dev:builder
```

Open `http://127.0.0.1:3200`. The first load can take up to a minute.

### Make your page

1. On the welcome screen, type your name and headline, then pick a theme. You can change both later.
2. Click a part on the left, such as **Profile** or a section, and fill in the form on the right.
3. Replace the demo person's details with your own. **Score** lists what is still missing.
4. Press **Save to site**. It writes your changes to `apps/site/portfolio.config.json`.

To see the finished site as a visitor sees it, run `pnpm dev` and open `http://127.0.0.1:3100`.

## Put it online

### One click: Publish to GitHub Pages (recommended)

1. Install Git and the GitHub CLI (see [Requirements](#requirements)).
2. In a terminal, run `gh auth login` once and follow the steps.
3. In the builder, press **Export**, then **Publish to GitHub Pages**.
4. Type a name for the repo, for example `portfolio`. The dialog shows your site address.
5. Press **Publish**.

The builder sets your site address, builds the site, makes a public repo on your account, turns on GitHub Pages and pushes the files. The site is online about a minute later. After a change, press **Publish** again.

> [!NOTE]
> The builder uses the GitHub CLI's own login. It reads only your GitHub user name and id. It never reads or keeps a token, and it never force pushes.

### One click: Publish to Vercel (no GitHub needed)

1. Sign up at [vercel.com](https://vercel.com). The free Hobby plan is for personal, non-commercial sites.
2. Make a key at [vercel.com/account/tokens](https://vercel.com/account/tokens).
3. In the builder, press **Export**, then **Publish to Vercel**. Paste the key and press **Save key**.
4. Type a project name, for example `portfolio`, and press **Publish**.

The builder makes the project on your Vercel account, sets your site address to it, builds the site and uploads only the site files. The site is online at an address like `https://portfolio.vercel.app` a minute or two later. After a change, press **Publish** again.

> [!NOTE]
> The key stays in `.portfolioforge.local.json` on your computer and goes only to Vercel. Vercel gets only the built site, not your config file or the builder, so keep your own copy of `apps/site/portfolio.config.json` and `apps/site/public/uploads`.

### By hand

Press **Export** in the builder. You get a folder that is a finished site: plain files, no build step. `DEPLOY.md` in the folder has every step.

- **GitHub Pages.** Upload the folder to a new public repo. In **Settings**, **Pages**, set **Source** to **GitHub Actions**.
- **Vercel.** Put the folder in a GitHub repo. In Vercel, import it with the preset **Other** and no build command.
- **Netlify or Cloudflare Pages.** Drop the folder on their upload page.

Before you export by hand, set your site address in the builder (**Site**, **Web address**). The build is made for that address. More in [Deploy to GitHub Pages](docs/deploy-github-pages.md).

## Build it with Claude Code or Codex

An AI coding agent can build the page for you. [AGENTS.md](AGENTS.md) tells the agent what to do. It asks for your details, edits only the config file and checks it with `pnpm validate`.

1. Open this folder in [Claude Code](https://claude.com/claude-code) or [Codex](https://openai.com/codex).
2. Ask it, for example:

```text
Build my portfolio. Ask me for my details first. Use the Terminal theme.
```

```text
Here is my CV as text. Fill my portfolio from it, then run pnpm validate.
```

```text
Start the site and show it to me.
```

The agent does not invent facts about you: it asks. To put the site online, use **Publish to GitHub Pages** or **Publish to Vercel** in the builder.

The builder's own AI buttons ("Fill from my CV", "Edit with AI", "Translate") can also use your installed `claude` or `codex` program, or an API key. You see each change before you accept it.

## GitHub profile README

The export can also make a README for your GitHub profile, with moving cards in your site's theme. The header card shows your hero's game or scene.

|                                                                                                                          Game header                                                                                                                           |                                                                                                                     Scene header                                                                                                                      |
| :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: |
| <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/github-readme/classic-football-dark.svg"><img alt="Classic header card: a pixel football match over the name" src="docs/images/github-readme/classic-football-light.svg"></picture>  | <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/github-readme/forge-scene-dark.svg"><img alt="Midnight header card: a red-lit city at night over the name" src="docs/images/github-readme/forge-scene-light.svg"></picture> |
| <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/github-readme/terminal-snake-dark.svg"><img alt="Terminal header card: a snake game over a prompt with the name" src="docs/images/github-readme/terminal-snake-light.svg"></picture> |      <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/github-readme/paper-scene-dark.svg"><img alt="Paper header card: an ink landscape over the name" src="docs/images/github-readme/paper-scene-light.svg"></picture>      |

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/github-readme/profile-example-dark.png"><img alt="The top of a real GitHub profile with a PortfolioForge README: the football game header card over the name" src="docs/images/github-readme/profile-example-light.png"></picture>

A real profile made with PortfolioForge: [open it on GitHub][profile-example].

[profile-example]: https://github.com/Brxerq

To use it, press **Export**, then **GitHub README**. The files go to `github-profile/` in the export folder. Put them in a public repo that has the same name as your GitHub user name.

## Features

- **5 themes** with their own palettes, fonts and layouts, in light and dark. Or use two colours of your own.
- **22 section kinds**, from projects and experience to a blog, a gallery and a video.
- **9 small games** for the hero, or 20 panoramic scenes.
- **11 languages** for the builder and the page, right-to-left too. A site can add up to 7 more.
- **Your own pictures**: cropped, made smaller and cleaned of camera data in the builder.
- **A score** from 0 to 100 for content, SEO, accessibility and design, with fixes.
- **Optional AI**: fill the page from your CV, edit any part, or translate the site.
- **SEO files** made for you: sitemap, favicon, share image, 404 page.
- **One-click publish** to GitHub Pages, free.

Every option is in [AGENTS.md](AGENTS.md).

## FAQ

<details>
<summary><b>Is it free?</b></summary>

Yes. PortfolioForge is free and open source ([MIT](LICENSE)). GitHub Pages hosts the site of a public repo for free.

</details>

<details>
<summary><b>Do I need to know how to code?</b></summary>

No. Download the ZIP, double-click the start file and fill in the forms. See [Start without coding](docs/start-without-coding.md).

</details>

<details>
<summary><b>Do I need AI or an API key?</b></summary>

No. Every part works without AI. AI only helps you write and edit text faster.

</details>

<details>
<summary><b>Can I use my own domain?</b></summary>

Yes, by hand. Set the Web address in the builder (**Site**) to your domain, press **Export** and push the folder. Then follow "Your own domain" in [Deploy to GitHub Pages](docs/deploy-github-pages.md). One-click **Publish** builds only for the `github.io` address.

</details>

<details>
<summary><b>How do I change my site later?</b></summary>

Start the builder again, make the change and press **Publish** again. Your details stay in `apps/site/portfolio.config.json`.

</details>

<details>
<summary><b>Can I add my own photo?</b></summary>

Yes. Use "Upload a picture" on a picture field in the builder, then press **Save to site**. The builder crops it, makes it smaller and removes camera data.

</details>

<details>
<summary><b>Does my data leave my computer?</b></summary>

Only when you press a button for it, such as **Publish**, "Get logo" or an AI button. The line under each AI button says what it sends. See [Privacy](#privacy).

</details>

## Troubleshooting

| Problem                                                  | Fix                                                                                                 |
| -------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| "Node.js is missing or too old"                          | Install the LTS version from [nodejs.org](https://nodejs.org), then start again.                    |
| "Port 3200 is already in use"                            | The builder may already be running: open `http://127.0.0.1:3200`. Or close the other program.       |
| The browser tab stays blank                              | Wait. The first load can take up to a minute while the builder compiles.                            |
| Publish says gh "is not installed" or "is not signed in" | Install the [GitHub CLI](https://cli.github.com), run `gh auth login`, then try again.              |
| Publish says your login "may not change workflow files"  | Run `gh auth refresh -s workflow`, then try again.                                                  |
| Publish to Vercel says Vercel "did not take this key"    | Make a new key at [vercel.com/account/tokens](https://vercel.com/account/tokens) and save it again. |
| `pnpm validate` lists problems                           | Each line gives the path and the allowed values. Fix each one.                                      |

Windows and Mac warnings when you open a start file: see [Start without coding](docs/start-without-coding.md).

## Privacy

- **The site** has no analytics and calls no other site, except a contact form service or a YouTube or Vimeo video that you add yourself.
- **The builder** runs only on your computer. It contacts another site only when you press a button for it, such as "Get logo" or **Publish**.
- **AI is optional.** Use your own `claude` or `codex` program, or an API key. The key stays on your computer, never in the site.

Details in [SECURITY.md](SECURITY.md).

## Help and contributing

- A bug or an idea: [open an issue](../../issues/new/choose). A question: [Discussions](../../discussions).
- A security problem: follow [SECURITY.md](SECURITY.md), not an issue.
- To contribute, read [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md).
- All docs are in the [docs index](docs/README.md).

## Licence

[MIT](LICENSE). Fonts and artwork: [docs/assets.md](docs/assets.md).
