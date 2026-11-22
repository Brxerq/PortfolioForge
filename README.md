# PortfolioForge

A portfolio site from one config file. Clone it, fill in `apps/site/portfolio.config.json` (or use the builder), and build a static site you can host anywhere. No tracking, no third-party requests, except the contact form's one POST to the address you set.

No coding? See [Start without coding](docs/start-without-coding.md).

|                                                                          |                                                                               |
| ------------------------------------------------------------------------ | ----------------------------------------------------------------------------- |
| ![Classic theme, dark mode](docs/screenshots/classic.png)                | ![Terminal theme, Phosphor palette, dark mode](docs/screenshots/terminal.png) |
| ![Midnight theme, Ember palette, dark mode](docs/screenshots/forge.png)  | ![Paper theme, Ivory palette, light mode](docs/screenshots/paper.png)         |
| ![Studio theme, Poster palette, light mode](docs/screenshots/studio.png) |                                                                               |

You need Node 22.12 or newer and pnpm 12.

```bash
pnpm install
pnpm dev
```

`pnpm dev` shows the site at `http://localhost:3100`.

## Edit with the builder

```bash
pnpm dev:builder
```

The builder runs at `http://127.0.0.1:3200`. It edits the config with a live preview. Click "Load from site" to start from your config, and "Save to site" to write it back. Upload your own pictures there.

![The builder: sections on the left, live preview in the middle, the Profile form on the right](docs/screenshots/builder.png)

In the builder you can also:

- Start from your name and headline, or from your CV (PDF, Word, `.txt` or `.md`), then pick a theme.
- See a score with suggestions, and fix them.
- Make a favicon and a share image, and get company logos.
- Use the builder in English, Arabic, Spanish, French, German, Portuguese, Russian, Japanese, Korean, Simplified Chinese or Traditional Chinese, and set the site's own language (right to left for Arabic, Urdu, Persian or Hebrew).
- With an AI: Edit with AI on any part or one list item, and Translate the whole site into one language.
- Pick a light and dark switch effect, and add up to 4 games to the hero as tabs.
- Export a ready-to-host folder or zip with `DEPLOY.md`, and a GitHub profile README with picture cards.

AI is optional. Connect your own `claude` (Claude Code) or `codex` (experimental) program with its own login, or an API key for Anthropic, OpenAI, Gemini or an OpenAI-compatible host. A key is saved in `.portfolioforge.local.json` in the repo root (gitignored), never in the browser or the site. Nothing goes to the AI until you press a button, and the line under the button says what goes where. Each AI change is shown first, and you accept or reject it. The built site never calls an AI. See `SECURITY.md` for how the programs are run.

## Edit with an AI agent

Ask Claude Code or Codex to build your portfolio. `AGENTS.md` tells it what to ask you and how to edit and check the config.

## Edit by hand

- Every field and its allowed values: `packages/schema/portfolio.config.schema.json` (generated) and `packages/schema/src/config.ts`.
- Check the file: `pnpm validate`. It names the path of each problem and the allowed values.
- Tidy the file: `pnpm format:config`.

## Build

```bash
pnpm build:site
```

The static site is in `apps/site/out`. To put it online for free without a domain, see [Deploy to GitHub Pages](docs/deploy-github-pages.md).

## Repo layout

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

To work on PortfolioForge itself, read `CONTRIBUTING.md`.
