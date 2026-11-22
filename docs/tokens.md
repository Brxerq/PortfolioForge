# Token contract

Every section variant, theme, palette and decoration talks to the page only through these CSS custom properties. A variant must never use a raw colour, a raw font family, or a `px` font size. `packages/sections/src/sections.test.ts` rejects raw colours, `px` font sizes, Tailwind `text-[<n>px]` and Tailwind's default palette classes (`bg-emerald-500`, `bg-black`) in every section file (`.css`, `.ts`, `.tsx`); the files it lets keep fixed art colours are in `packages/sections/src/token-exempt.ts`, each with its reason. `packages/themes/src/themes.test.ts` does the same for every theme folder, Classic's too, with each theme's exceptions in `packages/themes/src/<id>/exempt.ts`; every exempt value must still be in its file.

Themes and palettes set the values. Variants read them, directly or through the Tailwind classes in `packages/themes/tailwind-preset.cjs` (for example `text-muted-foreground`, `border-line`, `bg-accent-muted`, `rounded-md`). In Classic, `rounded-md`, `-lg` and `-xl` read `--pf-r-md`, `--pf-r-lg` and `--pf-r-xl`, which `look.radius` sets.

## Colour

| Token                    | Use                                                                |
| ------------------------ | ------------------------------------------------------------------ |
| `--bg`                   | Page background                                                    |
| `--surface`              | Cards and panels                                                   |
| `--surface-2`            | Raised or nested surfaces, hover fills                             |
| `--fg`                   | Body text                                                          |
| `--fg-muted`             | Secondary text (must still pass WCAG AA on `--bg` and `--surface`) |
| `--border`               | Lines, frames, dividers                                            |
| `--accent`               | Brand colour for fills and highlights                              |
| `--accent-fg`            | Text on an `--accent` fill                                         |
| `--link`                 | Link text                                                          |
| `--focus`                | Keyboard focus ring                                                |
| `--danger`               | Errors                                                             |
| `--success`              | Success states                                                     |
| `--hatch`                | Diagonal hatch stripes in rails and dividers                       |
| `--heat-0` .. `--heat-4` | Activity heatmap, least to most                                    |

Contrast rules (checked for every curated and custom palette):

- `--fg` and `--fg-muted` on `--bg`, `--surface` and `--surface-2`: at least 4.5:1.
- `--link` on `--bg` and `--surface`: at least 4.5:1.
- `--accent-fg` on `--accent`: at least 4.5:1.
- `--focus` on `--bg`: at least 3:1.

## Type

| Token                                                      | Use                                               |
| ---------------------------------------------------------- | ------------------------------------------------- |
| `--font-heading`, `--font-body`, `--font-mono`             | Font stacks from the chosen font pair             |
| `--step--1` .. `--step-5`                                  | Fluid type scale (`clamp()`), smallest to largest |
| `--leading-tight`, `--leading-normal`, `--leading-loose`   | Line heights                                      |
| `--tracking-tight`, `--tracking-normal`, `--tracking-wide` | Letter spacing                                    |

## Shape and space

| Token                                       | Use                                              |
| ------------------------------------------- | ------------------------------------------------ |
| `--radius-sm`, `--radius-md`, `--radius-lg` | Corner radii, set by `look.radius`               |
| `--space-1` .. `--space-12`                 | Spacing scale                                    |
| `--content-width`                           | Width of the content column, set by `look.width` |
| `--section-gap`                             | Space between sections, set by `look.density`    |
| `--border-width`                            | Line thickness                                   |

`--pf-x` is the page's x-direction: `1`, and `-1` under `html[dir='rtl']` (`packages/engine/src/page.css`, loaded by every theme). Multiply a slant or a sideways offset by it so it mirrors on a right-to-left page, for example `transform: translateX(calc(var(--pf-x) * 1.5rem))` or `skewX(calc(var(--pf-x) * -8deg))`. Logical properties (`inset-inline-start`, `margin-inline`) mirror by themselves and need no `--pf-x`.

## Motion

| Token                                    | Use                  |
| ---------------------------------------- | -------------------- |
| `--ease-out`                             | Default easing curve |
| `--dur-fast`, `--dur-base`, `--dur-slow` | Durations            |

`<html data-motion="none|subtle|lively">` says how much motion is allowed. `none` and `prefers-reduced-motion: reduce` both turn motion off. Animate only `transform` and `opacity`.

## Attributes on `<html>`

| Attribute      | Values                                                                          |
| -------------- | ------------------------------------------------------------------------------- |
| `data-mode`    | `light`, `dark`                                                                 |
| `data-palette` | Palette id                                                                      |
| `data-motion`  | `none`, `subtle`, `lively`                                                      |
| `data-radius`  | `sharp`, `soft`, `round`, `pill` (`look.radius`)                                |
| `data-density` | `compact`, `comfortable`, `airy` (`look.density`)                               |
| `data-pointer` | `none`, `spotlight`, `crosshair`, `magnetic`, `trail` (`decor.pointer.variant`) |

Own colours (`look.palette: { kind: 'custom', base, accent }`) set `data-palette="custom"`. The theme's `customPalette()` builds the full set of tokens from the two colours and keeps text contrast at WCAG AA.

`look.colors.canvas` sets `--canvas-color` on `:root`, the same in light and dark. Only the moving background reads it, with the accent as the fallback. It is decoration, so no contrast rule applies to it.

`look.colors.avatarRing`, `button`, `tag` and `title` re-colour one part each (`partColorCss` in `packages/themes/src/part-colors.ts`). On that part only, the accent scale becomes a ramp of the pick, and the text variables (`--foreground`, `--muted-foreground`, `--link-color`, `--link-hover-color`, `--term-ink`) become the pick moved toward black (light) or white (dark) until it passes 4.5:1 on `bg`, `surface` and `surface-2` of every palette of the theme, and on every fill Classic mixes from them for that part (`partBackdrops`: the glass of the default button and tag, the soft button and the highlight title). In dark mode a very light pick also darkens the part's accent scale, just enough that light text passes on those fills. The theme's own rules for each `look.style` option then draw the part. The avatar picture keeps the page's values.

Swappable parts (`look.style`, schema v3) add one attribute each: `data-avatar`, `data-avatar-ring`, `data-button`, `data-button-hover`, `data-icon-hover`, `data-card`, `data-tag`, `data-title`, `data-entrance`, `data-nodes`, `data-background`, `data-canvas`. `data-canvas` and `data-pointer` are drawn by client scripts (`canvas-fx.tsx`, `pointer-fx.tsx`) that stop for `data-motion="none"`, reduced motion and hidden tabs. The values are in `STYLE_OPTIONS` (`packages/schema/src/config.ts`). Each is always set; the first option is the theme's own look. A theme draws the other options with rules keyed on these attributes, and `packages/themes/src/classic/style-parts.test.ts` fails if one has no rule.

With mode `system`, no `data-mode` is set and a `prefers-color-scheme` media query picks the dark values, so it works without JavaScript.

Each theme's own choices (`look.themeOptions`, schema v15) add one attribute each, for the page's theme only: `data-opt-<key>` in kebab case, for example `data-opt-cursor`, `data-opt-drop-cap`, `data-opt-sparks`. Every key of that theme is always set, defaults filled in (`THEME_OPTION_DEFAULTS` and `themeOptionValues` in `packages/schema/src/config.ts`), so theme CSS keys on them like on the parts: `html[data-theme='paper'][data-opt-rule='heavy'] ...`. Classic has no own choices and gets none. Components read the same values: a layout with `themeOptionValues(tokens.themeOptions, '<id>')`, a shell with `themeOptionValues(props.themeOptions, '<id>')`.

`look.visitorThemes` (schema v11) lets a visitor switch to other built themes. Then `<html>` also carries `data-visitor-looks`: a JSON map from theme id to that theme's attributes (enums, palette ids and its own choices as `data-opt-*`, which hold the free-text Terminal prompt), the page's own theme first. The token CSS gains, for each other theme, its shape and contract colours under `:root[data-theme='<id>']` (its defaults and first palette) and its palettes' rules. The switch (`packages/themes/src/classic/theme-switch.tsx`) sets the attributes of the picked theme and removes the last theme's `data-opt-*`, and `VisitorShell` (`packages/themes/src/visitor-shell.tsx`) draws that theme's shell around that theme's own section tree (its layouts), which the engine draws for each offered theme. The server draws the page's own theme, so a returning visitor whose saved theme is another one sees the page swap to it on load. The pick is saved as `pf-theme`. Own colours stay on the page's own theme; `look.colors` part colours are checked against the palettes of every offered theme. A page without the list has none of this.

## Hooks a layout must keep

A theme's own section layout (`packages/sections/src/themed/<theme>/<kind>.tsx`) draws the kind its own way, but the builder and the style parts read these hooks, so it keeps every one the kind's Classic variant has for the same content. `expectEditHooks(theme, kind, variant)` in `packages/sections/src/themed/testing.ts` checks them against Classic; `themed.test.ts` runs it for every mapped layout.

- The section stays inside the shell root that carries `data-classic`: every `look.style` rule and own part colour keys on it. Do not render outside it (no portals to `body`).
- `data-pf-item="<index>"` on each top-level list item, the item's index in the content list (not its place on the page): a click on it opens Edit with AI on that item.
- `data-slot="panel"` on the section's block (`card`; the shells' entrance reveals `[data-slot="panel"] > *`), `data-slot="panel-title"` on the heading (`title`; use `PanelHeading`), `data-slot="tag"` on each tag (`tag`; use `Tag`). A theme that leaves a part out of `Theme.parts` need not keep its slot.
- `.pf-btn` on buttons and links drawn as buttons (`button`, `buttonHover`), `.pf-avatar` on the person's picture (`avatar`, `avatarRing`).
- The heading carries `id={ctx.headingId}`: the `<section>` is labelled by it.

A layout also reads `ctx.language`, the BCP 47 tag the page draws in (a translation page's own, such as `ar` on `/ar/`), and `ctx.dir` (`ltr` or `rtl`). Format dates and numbers with `Intl` and `ctx.language`, for example `new Intl.DateTimeFormat(ctx.language, { month: 'short', year: 'numeric' })`, not a fixed locale.

## The only inline blocks

The generated page has exactly two inline blocks in `<head>` made by `packages/engine/src/tokens.ts`, and one JSON-LD block:

1. `<style>`: the token CSS, built only from curated palette values and schema-validated values (enums and `#hex` colours).
2. `<script>`: a fixed string with no user data. It applies a visitor's saved theme (only one in `data-visitor-looks`), palette and light/dark choice before the first paint.
3. `<script type="application/ld+json">`: the schema.org Person from `personJsonLd` (`apps/site/lib/site-files.ts`): the name, headline and https social links, `JSON.stringify`d with `<` escaped.

No other `dangerouslySetInnerHTML` is allowed, except the sanitised rich-text renderer.
