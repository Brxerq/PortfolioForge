# PortfolioForge

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge logo" src="docs/portfolioforge-logo-light.png" width="420">
</picture>

A free, open source portfolio builder. Fill in one config file, or use the builder on your own computer, and get a static site you can host anywhere. No account, no hosting to pay for, no tracking.

It is for anyone who wants their own portfolio site: developers, designers, students, freelancers. No coding? See [Start without coding](docs/start-without-coding.md).

![The builder: sections on the left, live preview in the middle, the Profile form on the right](docs/screenshots/builder.png)

|                                                                          |                                                                               |
| ------------------------------------------------------------------------ | ----------------------------------------------------------------------------- |
| ![Classic theme, dark mode](docs/screenshots/classic.png)                | ![Terminal theme, Phosphor palette, dark mode](docs/screenshots/terminal.png) |
| ![Midnight theme, Ember palette, dark mode](docs/screenshots/forge.png)  | ![Paper theme, Ivory palette, light mode](docs/screenshots/paper.png)         |
| ![Studio theme, Poster palette, light mode](docs/screenshots/studio.png) |                                                                               |

## Quick start

You need Node 22.12 or newer and pnpm 12.5.1. To get pnpm, run `corepack enable` if your Node includes Corepack, or `npm install -g pnpm@12.5.1`. Clone or download this repo, then run these in its folder:

```bash
pnpm install
pnpm dev:builder
```

Open `http://127.0.0.1:3200` in your browser. The first open can take up to a minute while the builder compiles; the tab stays blank until then. The builder loads your saved site (`apps/site/portfolio.config.json`) by itself. While that site still shows the demo person, a short welcome comes first: your name and headline (or your CV, with an AI connected), then a theme. You can skip each step. "Save to site" writes your page back to the config. "Load from site" reads the file again after you edit it by hand.

To see the site itself, run `pnpm dev` and open `http://127.0.0.1:3100`.

## Cost

Free. The code is under the MIT licence. Hosting on GitHub Pages is free too.

## What goes where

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

The builder shows each AI change first, and you accept or reject it. [SECURITY.md](SECURITY.md) says how the two programs are locked down and what is not yet checked by hand.

**Next.js telemetry.** Next.js runs the builder and the dev server, and can send anonymous usage data. This repo turns that off, with one case left: `pnpm dev` or `pnpm dev:builder` typed in a terminal may still send usage data. [SECURITY.md](SECURITY.md) has the command that turns that off too.

## What the builder does

- Start from your name and headline, then pick a theme.
- Edit every section with a live preview, and upload your own pictures.
- See a score with suggestions, and fix them.
- Make a favicon and a share image, and get company logos.
- Use the builder in English, Arabic, Spanish, French, German, Portuguese, Russian, Japanese, Korean, Simplified Chinese or Traditional Chinese, and set the site's own language (right to left for Arabic, Urdu, Persian or Hebrew).
- With an AI: fill the page from your CV (PDF, Word, `.txt` or `.md`), Edit with AI on any part or one list item, and Translate the whole site into one language.
- Pick a light and dark switch effect, and add up to 4 games to the hero as tabs.
- Export a ready-to-host folder or zip with `DEPLOY.md`, and a GitHub profile README with picture cards.

## Other ways to edit

**With an AI agent.** Ask Claude Code or Codex to build your portfolio. [AGENTS.md](AGENTS.md) tells it what to ask you and how to edit and check the config.

**By hand.** Edit `apps/site/portfolio.config.json`.

- Every field and its allowed values: `packages/schema/portfolio.config.schema.json` (generated) and `packages/schema/src/config.ts`.
- Check the file: `pnpm validate`. It names the path of each problem and the allowed values.
- Tidy the file: `pnpm format:config`.

## Build

```bash
pnpm build:site
```

The static site is in `apps/site/out`. To put it online, see [Deploy to GitHub Pages](docs/deploy-github-pages.md), or press Export in the builder.

## Help

- A bug or an idea: [open an issue](../../issues/new/choose).
- A question: [Discussions](../../discussions).
- A security problem: do not open an issue. Follow [SECURITY.md](SECURITY.md).

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md). Planned work is in the [roadmap](docs/ROADMAP.md), and changes are in the [changelog](CHANGELOG.md).

Repo layout:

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

## Licence

[MIT](LICENSE). Fonts and artwork have their own entries in [docs/assets.md](docs/assets.md).
