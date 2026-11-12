# Instructions for AI coding agents

This file is for Claude Code, Codex and other coding agents. `CLAUDE.md` points here.

There are two kinds of work in this repo. First decide which one the person wants.

## A. Build the person's own portfolio (most people)

The whole site comes from one file: `apps/site/portfolio.config.json`. Its schema is in `packages/schema/src/config.ts`.

1. Ask the person for their details: name, headline, short bio, links, work history, projects. Ask which look they like.
2. Edit only `apps/site/portfolio.config.json`. For pictures, use a built-in one such as `builtin:pixel-dev`. For the person's own photo, tell them to run `pnpm dev:builder`, click "Load from site", use "Upload a picture", then "Save to site". That writes `apps/site/public/uploads` and the `assets` entry for you; do not write image entries by hand.
3. After each edit, run `pnpm validate`. It lists every problem with its path, for example `sections[0].content.ctas[1].href`. Fix them all. Then run `pnpm format:config` to write the file in its standard layout.
4. Run `pnpm dev` and open the URL it prints (normally `http://localhost:3100`). Show the person the result.
5. When they are happy, run `pnpm build:site`. The static site is in `apps/site/out`.

Rules for the config:

- Links must start with `https://`, `mailto:` or `tel:`, or be an in-page anchor like `#projects`.
- Every uploaded image needs alt text, or `"decorative": true`.
- Section `content` must match that section kind's schema in `packages/sections/src/<kind>/schema.ts`. The variant must be one listed in that kind's `index.ts`.
- Do not add HTML to text fields. Bio paragraphs allow `**bold**`, `*italic*` and `[link](https://...)`.
- Never invent facts about the person. Ask.
- Do not send the person's data to any service unless they ask you to.

## B. Work on PortfolioForge itself (contributors)

Read `CONTRIBUTING.md` and `docs/tokens.md` first.

- Demo data only. The demo person is `Hassaan` (first name only) with `example.com` addresses and invented companies. Never add a real person, company, handle or photo.
- Section variants use CSS tokens only (no raw colours, no `px` font sizes). The tests check this.
- Adding a section or variant means adding files plus one line in a registry. Do not edit unrelated files.
- Before you say a change is done, run `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build:site` and `pnpm test:e2e`. All must pass.
- Do not change the config schema without asking the maintainers. It is versioned (`schemaVersion`), and every change needs a migration in `packages/schema/src/parse.ts`.
