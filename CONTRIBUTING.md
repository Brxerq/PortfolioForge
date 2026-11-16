# Contributing to PortfolioForge

Thank you for helping. This file says how to set up the repo and what every change must pass. Step-by-step recipes (add a section kind, a variant, a style part option, a built-in picture) are in `AGENTS.md`. They work for people too.

## Set up

You need Node 22.12 or newer and pnpm 12.

```bash
pnpm install
pnpm typecheck
pnpm lint
pnpm test
```

All scripts are Node scripts, so they run the same on Windows, macOS and Linux.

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

`tests/e2e/game-previews.spec.ts` compares each hero game's still frame with stored Windows pictures (it skips on Linux CI). Never update those pictures to make a change pass: a change there is a change to what visitors see.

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

Without the file, the check prints a notice and passes. Run it before you open a pull request:

```bash
pnpm check:demo-data
```

## Pull requests

- Run the checks above first. All must pass.
- Keep one topic per pull request.
- Say what you checked and how.
