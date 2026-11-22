## What changed

<!-- One topic per pull request. Link the issue: "Closes #123". -->

## How I checked it

<!-- What you ran and what you looked at: light and dark, desktop and phone width, keyboard. -->

## Checks

All of these pass on my computer (the same list as CI and `CONTRIBUTING.md`):

- [ ] `pnpm format:check`
- [ ] `pnpm lint`
- [ ] `pnpm typecheck`
- [ ] `pnpm test`
- [ ] `pnpm validate`
- [ ] `pnpm check:demo-data`
- [ ] `pnpm build:site`
- [ ] `pnpm build:builder`
- [ ] `pnpm test:e2e`

## Rules

- [ ] Demo data only: no real person, company, handle or photo.
- [ ] A schema change is additive and follows the schema rule in `AGENTS.md`.
- [ ] A new font, image or other asset has its row in `docs/assets.md`.
- [ ] `CHANGELOG.md` has a line under "Unreleased", if a person who uses PortfolioForge would notice the change.
