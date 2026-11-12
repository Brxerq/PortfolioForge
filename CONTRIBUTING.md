# Contributing to PortfolioForge

Thank you for helping. This file says how to set up the repo and what every change must pass.

## Set up

You need Node 22.12 or newer and pnpm 12.

```bash
pnpm install
pnpm typecheck
pnpm lint
pnpm test
```

All scripts are Node scripts, so they run the same on Windows, macOS and Linux.

## Rules for every change

- **Demo data only.** The demo person is called `Hassaan` (first name only). Use `hassaan@example.com`, `https://example.com/...` and invented companies such as Acme Labs or Northwind. Never add a real person, company, handle, address, phone number or photo.
- **Tokens only.** Section variants use the CSS variables in [docs/tokens.md](docs/tokens.md). No raw colours.
- **Accessible.** Every control has a name, works with the keyboard, and passes axe.
- **No tracking.** No analytics, cookies or third-party requests at runtime.
- **Licences.** Record the licence of every new font, image, sound or other asset in `docs/assets.md`. If you are not sure the licence allows it, do not add it.
- **Small changes.** Add only what the change needs.

## The demo-data check

`pnpm check:demo-data` fails if a word from a deny-list appears in any file that git tracks or would track.

The deny-list is a local file, `.private-denylist.txt`, in the repo root. It is gitignored and must never be committed. Maintainers keep their own list: one word or phrase per line, matched without regard to case. Lines that start with `#` are comments.

Without the file, the check prints a notice and passes. Run it before you open a pull request:

```bash
pnpm check:demo-data
```

## Pull requests

- Run `pnpm format`, `pnpm typecheck`, `pnpm lint` and `pnpm test` first. All must pass.
- Keep one topic per pull request.
- Say what you checked and how.
