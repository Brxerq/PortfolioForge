# PortfolioForge

A portfolio site from one config file. Clone it, fill in `apps/site/portfolio.config.json` (or use the builder), and build a static site you can host anywhere. No tracking, no third-party requests.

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

The builder runs at `http://localhost:3200`. It edits the config with a live preview. Click "Load from site" to start from your config, and "Save to site" to write it back. Upload your own pictures there.

The builder's "AI helper" is optional. It works with your own Anthropic or OpenAI API key, which stays in your browser. When you press its button, the text you chose (your CV, or one section) goes to that provider and nowhere else. The built site never calls it.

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
- `packages/themes`: themes and palettes: Classic, Terminal and Midnight (id `forge`).
- `packages/engine`: renders a config into a page, and the built-in pictures.
- `packages/decor`: frame, grid and other page decoration.
- `packages/ui`: form controls for the builder.
- `packages/demo-data`: the demo person, Hassaan.

To work on PortfolioForge itself, read `CONTRIBUTING.md`.
