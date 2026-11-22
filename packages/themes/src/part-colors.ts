import { contrast } from './contrast';
import { mix, ramp } from './classic/palettes';
import { tileChip } from './studio/palettes';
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

const pagesOf = (palettes: Palette[], mode: 'light' | 'dark') =>
  palettes.flatMap((p) => [p[mode].bg, p[mode].surface, p[mode]['surface-2']]).map(long);

/**
 * The part's accent scale: a ramp of the pick between the first palette's light and dark page. In dark mode a
 * very light pick is darkened first, just enough that white text still passes AA on the fills mixed from it
 * (a yellow highlight under light text).
 */
function scaleOf(pick: string, palettes: Palette[], mode: 'light' | 'dark') {
  const make = (c: string) => ramp(c, long(palettes[0]!.light.bg), long(palettes[0]!.dark.bg));
  pick = long(pick);
  if (mode === 'light') return make(pick);
  const pages = pagesOf(palettes, 'dark');
  for (let t = 0; t < 1; t += 0.05) {
    const s = make(mix(pick, '#000000', t));
    const fills = pages.flatMap((bg) => [mix(bg, s[4]!, 0.4), mix(bg, s[4]!, 0.18), mix(bg, s[5]!, 0.14)]);
    if (fills.every((f) => contrast('#ffffff', f) >= 4.5)) return s;
  }
  return make('#000000');
}

/**
 * Every colour a part's text can sit on, for one mode: each page colour of every palette the visitor can switch
 * to, and the fills Classic mixes from it (classic.css): the glass of the default button and tag (.prism, white or
 * accent-100 over the page), the soft button (18% of accent-400) and the highlight title (40% of accent-400).
 */
export function partBackdrops(pick: string, palettes: Palette[], mode: 'light' | 'dark') {
  const scale = scaleOf(pick, palettes, mode);
  const [a100, a400, a500] = [scale[1]!, scale[4]!, scale[5]!];
  const pages = pagesOf(palettes, mode);
  const glass =
    mode === 'light'
      ? pages.flatMap((bg) => [mix(bg, '#ffffff', 0.9), mix(bg, a100, 0.6)])
      : pages.flatMap((bg) => [mix(bg, '#ffffff', 0.1), mix(bg, a500, 0.14)]);
  return [...pages, ...glass, ...pages.flatMap((bg) => [mix(bg, a400, 0.18), mix(bg, a400, 0.4)])];
}

/** A part's text colour for one mode: the pick moved toward black (light) or white (dark) until it passes AA on every backdrop. */
export function partInk(
  pick: string,
  palettes: Palette[],
  mode: 'light' | 'dark',
  on = partBackdrops(pick, palettes, mode)
) {
  const toward = mode === 'light' ? '#000000' : '#ffffff';
  // Whole steps up to t = 1 exactly, so pure black or white is always tried.
  for (let i = 0; i <= 20; i++) {
    const ink = mix(long(pick), toward, i / 20);
    if (on.every((bg) => contrast(ink, bg) >= 4.5)) return ink;
  }
  return toward;
}

const onInk = (ink: string) => (contrast('#000000', ink) >= contrast('#ffffff', ink) ? '#000000' : '#ffffff');

/**
 * Rules that re-colour each part from inside: the theme's own rules for that part read these variables, so every
 * look.style option keeps working. `!important` beats the themes' per-item variables (Terminal's tag colours).
 */
export function partColorCss(colors: Partial<Record<ColorPart, string>>, palettes: [Palette, ...Palette[]]) {
  const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900].map((s) => `colors-accent-${s}`);
  const INKS = ['foreground', 'muted-foreground', 'link-color', 'link-hover-color', 'term-ink', 'avatar-ring-color'];
  let css = '';
  for (const part of Object.keys(PART_COLOR_TARGETS) as ColorPart[]) {
    const pick = colors[part];
    if (!pick) continue;
    const sel = `[data-classic] ${PART_COLOR_TARGETS[part]}`;
    const vars = (mode: 'light' | 'dark') =>
      scaleOf(pick, palettes, mode)
        .map((c, i) => `--${STEPS[i]}:${c} !important;`)
        .join('') +
      INKS.map((v) => `--${v}:${partInk(pick, palettes, mode)} !important;`).join('') +
      // Readable letters on the ink, for a theme that fills the part with it (Studio's buttons and tags on a tile).
      `--part-on:${onInk(partInk(pick, palettes, mode))} !important;`;
    css += `${sel}{${vars('light')}}.dark ${sel}{${vars('dark')}}`;
  }
  // The ring's colour stays on the ring: the picture inside gets the page's own values back (Terminal tints it).
  if (colors.avatarRing) {
    const vars = [...STEPS, ...INKS];
    css += `[data-classic]{${vars.map((v) => `--pf-keep-${v}:var(--${v});`).join('')}}`;
    css += `[data-classic] .pf-avatar > *{${vars.map((v) => `--${v}:var(--pf-keep-${v}) !important;`).join('')}}`;
  }
  return css;
}

/**
 * A section's own accent (sections[].style.accent): the accent steps and the link and accent inks inside that one
 * section, readable (AA) on every palette given, as for a part's own colour. `--section-ink` is the pick as plain
 * words on the page or a card (AA there). `--section-fill` and
 * `--section-fill-on` are the pick itself and its readable letters, for a theme that fills a section (Studio), and
 * `--section-fill-chip` a tag's fill on it that keeps those letters AA.
 * The selector carries no weight (`:where`), so a theme's own rule on the section still wins where it must.
 */
export function sectionAccentCss(id: string, pick: string, palettes: [Palette, ...Palette[]]) {
  const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900].map((s) => `colors-accent-${s}`);
  const fill = long(pick);
  const on = contrast('#000000', fill) >= contrast('#ffffff', fill) ? '#000000' : '#ffffff';
  const chip = tileChip(fill, on, on === '#000000' ? '#ffffff' : '#000000');
  const sel = `.pf-section:where(#${id})`;
  // Plain words (a name, ==words==) sit on the page or a card, never on a fill mixed from the pick: so this ink
  // stays far closer to the pick (red stays red in dark mode, where the fills push `ink` near white).
  const text = (on: Palette[], mode: 'light' | 'dark') => {
    const pages = pagesOf(on, mode);
    return partInk(pick, on, mode, [...pages, ...pages.map((bg) => mix(bg, '#ffffff', mode === 'light' ? 0.9 : 0.1))]);
  };
  const vars = (mode: 'light' | 'dark') => {
    const ink = partInk(pick, palettes, mode);
    const inkOn = contrast('#000000', ink) >= contrast('#ffffff', ink) ? '#000000' : '#ffffff';
    return (
      scaleOf(pick, palettes, mode)
        .map((c, i) => `--${STEPS[i]}:${c};`)
        .join('') +
      `--accent:${ink};--accent-fg:${inkOn};--link:${ink};--link-color:${ink};--link-hover-color:${ink};` +
      `--section-ink:${text(palettes, mode)};--section-fill:${fill};--section-fill-on:${on};--section-fill-chip:${chip}`
    );
  };
  // One ink per palette too, so a dark palette keeps the pick's own hue though a greyer one beside it cannot.
  const ids = [...new Set(palettes.map((p) => p.id))];
  const own = ids
    .map((pid) => {
      const on = palettes.filter((p) => p.id === pid);
      const at = `html[data-palette='${pid}']`;
      return (
        `${at}:not(.dark) ${sel}{--section-ink:${text(on, 'light')}}` +
        `${at}.dark ${sel}{--section-ink:${text(on, 'dark')}}`
      );
    })
    .join('');
  return `${sel}{${vars('light')}}.dark ${sel}{${vars('dark')}}${ids.length > 1 ? own : ''}`;
}
