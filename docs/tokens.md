# Token contract (draft)

Every section variant, theme, palette and decoration talks to the page only through these CSS custom properties. A variant must never use a raw colour, a raw font family, or a `px` font size. A test will reject them (phase 3).

Themes and palettes set the values. Variants read them.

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

## Motion

| Token                                    | Use                  |
| ---------------------------------------- | -------------------- |
| `--ease-out`                             | Default easing curve |
| `--dur-fast`, `--dur-base`, `--dur-slow` | Durations            |

`<html data-motion="none|subtle|lively">` says how much motion is allowed. `none` and `prefers-reduced-motion: reduce` both turn motion off. Animate only `transform` and `opacity`.

## Attributes on `<html>`

| Attribute      | Values                     |
| -------------- | -------------------------- |
| `data-mode`    | `light`, `dark`            |
| `data-palette` | Palette id                 |
| `data-motion`  | `none`, `subtle`, `lively` |

With mode `system`, no `data-mode` is set and a `prefers-color-scheme` media query picks the dark values, so it works without JavaScript.

## The only two inline blocks

The generated page has exactly two inline blocks in `<head>`, both made by `packages/engine/src/tokens.ts`:

1. `<style>`: the token CSS, built only from curated palette values and schema-validated values (enums and `#hex` colours).
2. `<script>`: a fixed string with no user data. It applies a visitor's saved light/dark choice before the first paint.

No other `dangerouslySetInnerHTML` is allowed, except the sanitised rich-text renderer.
