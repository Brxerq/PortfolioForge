import { readable } from './classic/theme';
import { mix, ramp } from './classic/palettes';
import type { Palette } from './types';

/** The parts that can wear their own colour (look.colors), and where they are on the page in every theme. */
export const PART_COLOR_TARGETS = {
  avatarRing: ':is(.pf-avatar, .avatar-ring)',
  button: '.pf-btn',
  tag: "[data-slot='tag']",
  title: "[data-slot='panel-title']"
} as const;

export type ColorPart = keyof typeof PART_COLOR_TARGETS;

const long = (hex: string) =>
  (hex.length === 4 ? '#' + [...hex.slice(1)].map((c) => c + c).join('') : hex).toLowerCase();

/**
 * The text colour of a part with its own colour, for one mode: the pick moved toward black (light) or white
 * (dark) until it passes AA on every page colour of every palette the visitor can switch to, and on a light
 * tint of the pick (the soft button and the highlight sit on one).
 */
export function partInk(pick: string, palettes: Palette[], mode: 'light' | 'dark') {
  pick = long(pick);
  const pages = palettes.flatMap((p) => [p[mode].bg, p[mode].surface, p[mode]['surface-2']]).map(long);
  const tints = pages.map((bg) => mix(bg, pick, 0.2));
  return readable(pick, mode === 'light' ? '#000000' : '#ffffff', 4.5, ...pages, ...tints);
}

/**
 * Rules that re-colour each part from inside: the theme's own rules for that part read these variables, so every
 * look.style option keeps working. `!important` beats the themes' per-item variables (Terminal's tag colours).
 */
export function partColorCss(colors: Partial<Record<ColorPart, string>>, palettes: [Palette, ...Palette[]]) {
  const [first] = palettes;
  const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900].map((s) => `colors-accent-${s}`);
  const INKS = ['foreground', 'muted-foreground', 'link-color', 'link-hover-color', 'term-ink', 'avatar-ring-color'];
  let css = '';
  for (const part of Object.keys(PART_COLOR_TARGETS) as ColorPart[]) {
    const pick = colors[part];
    if (!pick) continue;
    const sel = `[data-classic] ${PART_COLOR_TARGETS[part]}`;
    const scale = ramp(long(pick), long(first.light.bg), long(first.dark.bg))
      .map((c, i) => `--${STEPS[i]}:${c} !important;`)
      .join('');
    const ink = (c: string) => INKS.map((v) => `--${v}:${c} !important;`).join('');
    css += `${sel}{${scale}${ink(partInk(pick, palettes, 'light'))}}`;
    css += `.dark ${sel}{${ink(partInk(pick, palettes, 'dark'))}}`;
  }
  // The ring's colour stays on the ring: the picture inside gets the page's own values back (Terminal tints it).
  if (colors.avatarRing) {
    const vars = [...STEPS, ...INKS];
    css += `[data-classic]{${vars.map((v) => `--pf-keep-${v}:var(--${v});`).join('')}}`;
    css += `[data-classic] .pf-avatar > *{${vars.map((v) => `--${v}:var(--pf-keep-${v}) !important;`).join('')}}`;
  }
  return css;
}
