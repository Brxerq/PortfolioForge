# Contributing to PortfolioForge

Thank you for helping. This file says how to set up the repo and what every change must pass. Step-by-step recipes (add a section kind, a variant, a style part option, a built-in picture) are in `AGENTS.md`. They work for people too.

## Report a bug or ask for a feature

- A bug or a feature: [open an issue](../../issues/new/choose) and fill in the form. For a bug, give the steps, your system, and your Node and pnpm versions.
- A question: use [Discussions](../../discussions).
- A security problem: never a public issue. Follow [SECURITY.md](SECURITY.md).

Planned work is in [docs/ROADMAP.md](docs/ROADMAP.md).

## Set up

You need Node 22.12 or newer and pnpm 12.5.1.

1. Fork the repo on GitHub, then clone your fork.
2. Install and run the fast checks:

```bash
corepack enable   # or: npm install -g pnpm@12.5.1
pnpm install
pnpm typecheck
pnpm lint
pnpm test
```

3. Start what you work on:

| Command            | Starts      | Address                 |
| ------------------ | ----------- | ----------------------- |
| `pnpm dev:builder` | The builder | `http://127.0.0.1:3200` |
| `pnpm dev`         | The site    | `http://127.0.0.1:3100` |

Both reload when you save a file. In the builder, do not press **Save to site** for a test: it writes `apps/site/portfolio.config.json`. Never commit a changed demo config by mistake.

All scripts are Node scripts, so they run the same on Windows, macOS and Linux.

## Where things are

| Folder               | What it holds                                                                   |
| -------------------- | ------------------------------------------------------------------------------- |
| `apps/site`          | The static site. `apps/site/portfolio.config.json` is the demo config.          |
| `apps/builder`       | The builder: forms, preview, Export, Publish, the AI helper and its API routes. |
| `packages/schema`    | The config schema, `SCHEMA_VERSION` and `migrate`.                              |
| `packages/sections`  | Every section kind, its variants, the themed layouts and the hero games.        |
| `packages/themes`    | The 5 themes: palettes, fonts, shells (nav, footer, dock) and their CSS.        |
| `packages/engine`    | Draws a page from a config: tokens, built-in pictures, scenes and page words.   |
| `packages/decor`     | Page effects: frame, grid, rulers, texture, pointer.                            |
| `packages/export`    | The site export and the GitHub profile README cards.                            |
| `packages/ui`        | Shared builder form parts.                                                      |
| `packages/demo-data` | The demo person, Hassaan.                                                       |
| `scripts`            | Scaffolds, generators and the demo-data check.                                  |
| `tests`              | Unit tests (`tests/unit`) and browser tests (`tests/e2e`).                      |
| `docs`               | Guides and reference. Start at `docs/README.md`.                                |

## Your first contribution

1. Pick an issue, or open one first for a large change, so we can agree on it.
2. Make a branch: `git checkout -b short-topic-name`.
3. Make the smallest change that fully solves it. Add or change a test that proves it.
4. Run the checks below. All must pass.
5. Push your branch and open a pull request against `main`. Fill in the form.

Good first changes: a new section variant, a new style part option, a translation fix in `packages/engine/src/strings`, or a clearer sentence in the docs. The recipes for each are in `AGENTS.md`.

## Checks

Every change must pass all of these:

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm validate
pnpm check:demo-data
pnpm build:site
pnpm build:builder
pnpm test:e2e
```

`pnpm test:e2e` builds nothing itself: run both builds first. It serves the site on port 4173 and the builder on port 4174.

`tests/e2e/game-previews.spec.ts` compares each hero game's still frame with stored Windows pictures (the Windows CI job compares them; the Linux job skips them). Never update those pictures to make a change pass: a change there is a change to what visitors see.

## Rules for every change

- **Demo data only.** The demo person is called `Hassaan` (first name only). Use `hassaan@example.com`, `https://example.com/...` and invented companies such as Acme Labs or Northwind. Never add a real person, company, handle, address, phone number or photo.
- **Tokens only.** Section variants use the CSS variables in [docs/tokens.md](docs/tokens.md). No raw colours, no `px` font sizes.
- **Accessible.** Every control has a name, works with the keyboard, and passes axe. Motion stops for `data-motion="none"` and reduced motion.
- **No tracking.** No analytics, cookies or third-party requests at runtime.
- **Additive schema changes only.** New optional fields, new choices and new section kinds are fine. Each raises `SCHEMA_VERSION` and adds a line to `migrate` in `packages/schema/src/parse.ts` (see `AGENTS.md`). Then run `pnpm gen:schema`. Ask the maintainers before you rename or remove anything.
- **Licences.** Record the licence of every new font, image, sound or other asset in `docs/assets.md`. If you are not sure the licence allows it, do not add it.
- **Small changes.** Add only what the change needs.

## Scaffolds

- `pnpm new:section <kind>` adds a section kind: its folder, the registry line, the kind in the schema and the version bump. Then change its schema and variant.
- `pnpm new:theme <id>` starts a theme from an id in `THEME_IDS`.
- `pnpm gen:schema` writes `packages/schema/portfolio.config.schema.json`. A test fails when it is out of date.

## Add a theme

See "Add a theme" in `AGENTS.md`.

## The demo-data check

`pnpm check:demo-data` fails if a word from a deny-list appears in any file that git tracks or would track.

The deny-list is a local file, `.private-denylist.txt`, in the repo root. It is gitignored and must never be committed. Maintainers keep their own list: one word or phrase per line, matched without regard to case. Lines that start with `#` are comments.

Without the file, the check prints a notice and passes. So on your computer and in CI it checks nothing: only a run with a maintainer's private list is a real check. Maintainers: run it with your list before you merge a pull request. Contributors: still run it before you open a pull request:

```bash
pnpm check:demo-data
```

## Branches and pull requests

- Work on a branch of your fork, never on `main`. Open the pull request against `main`.
- Run the checks above first. All must pass. CI runs the same list.
- Keep one topic per pull request.
- Say what you checked and how. The pull request form asks for it.
- Add a line to `CHANGELOG.md` under "Unreleased" when a person who uses PortfolioForge would notice the change.

## Commit messages

One line in plain English that says what changed for the person who uses it. No `feat:` or `fix:` prefixes. The history looks like this:

- Start with the area when it helps, then a colon: `Builder: a list of pictures takes many files at once`.
- Join several changes in one commit with semicolons.
- Name the schema version when it rises: `(schema v26)`.
