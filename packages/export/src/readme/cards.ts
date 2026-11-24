import { themeOptionValues, type GameId, type PortfolioConfig } from '@portfolioforge/schema';
import {
  getTheme,
  namePlatePath,
  namePlateUnknown,
  partInk,
  type ColorTokens,
  type Palette
} from '@portfolioforge/themes';
import type { SceneWeather } from '@portfolioforge/engine/scene-weather';
import { gameClip } from './games';

/** The width GitHub gives a README image on a desktop screen. */
const WIDTH = 840;
const PAD = 24;
const LINE = WIDTH - 2 * PAD;
// System font stacks only: GitHub shows a card as an image, and an image loads no font.
const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
const MONO = "ui-monospace,SFMono-Regular,'Cascadia Code',Menlo,Consolas,monospace";
const SERIF = "Georgia,'Times New Roman',Times,serif";
const HEAVY = "'Arial Black','Helvetica Neue',Helvetica,Arial,sans-serif";
const RADIUS: Record<PortfolioConfig['look']['radius'], number> = { sharp: 0, soft: 8, round: 14, pill: 20 };

/** A card file's own mode: a light and a dark file are written, and the README picks one for the visitor. */
export type Mode = 'light' | 'dark';
type Skin = 'classic' | 'terminal' | 'forge' | 'paper' | 'studio';
const FONT: Record<Skin, string> = { classic: SANS, terminal: MONO, forge: SANS, paper: SERIF, studio: SANS };
const skinOf = (config: PortfolioConfig) => getTheme(config.look.theme).id as Skin;

type Token = keyof ColorTokens;
/**
 * Each paint role and the tokens it reads: [fill, stroke]. Text sits only on pairs the palettes must pass
 * (docs/tokens.md): fg, fg-muted and link on bg (`card`), fg and fg-muted on surface (`chip`, `bar`), accent-fg
 * on accent (`tile`). The text roles `tag`, `bt` and `on` name the shape they sit on; the others sit on the card.
 */
const ROLES = {
  card: ['bg'],
  edge: [undefined, 'border'],
  poster: [undefined, 'fg'],
  chip: ['surface', 'border'],
  bar: ['surface', 'border'],
  tile: ['accent'],
  rule: ['border'],
  fg: ['fg'],
  mu: ['fg-muted'],
  ln: ['link'],
  ac: ['accent'],
  // A card's title and the mark beside it: look.colors.title.
  hd: ['fg'],
  mark: ['accent'],
  // A chip's text: look.colors.tag.
  tag: ['fg'],
  bt: ['fg-muted'],
  on: ['accent-fg']
} as const satisfies Record<string, readonly [Token?, Token?]>;
type Role = keyof typeof ROLES;

/**
 * The theme's own CSS variables for the picked palette and mode (Studio's poster tiles, `studio-tile-1` and on), read
 * from the rules the theme writes for the page: a game clip paints with them as the game does.
 */
function paletteVars(config: PortfolioConfig, mode: Mode): Record<string, string> {
  const theme = getTheme(config.look.theme);
  const { palette } = config.look;
  const own = typeof palette !== 'string';
  const css = (own ? theme.customPalette?.(palette.base, palette.accent).css : theme.css) ?? '';
  const open = `html[data-palette='${own ? 'custom' : cardPalette(config).id}']${mode === 'dark' ? '.dark' : ''}{`;
  const vars: Record<string, string> = {};
  for (let at = css.indexOf(open); at >= 0; at = css.indexOf(open, at + 1)) {
    const body = css.slice(at + open.length, css.indexOf('}', at));
    for (const [, k, v] of body.matchAll(/--([\w-]+):([^;]+);/g)) vars[k!] = v!.trim();
  }
  return vars;
}

/** The palette a config names, or the theme's first one (as the site does). */
export function cardPalette(config: PortfolioConfig): Palette {
  const theme = getTheme(config.look.theme);
  const { palette } = config.look;
  if (typeof palette !== 'string')
    return theme.customPalette?.(palette.base, palette.accent).palette ?? theme.palettes[0];
  return theme.palettes.find((p) => p.id === palette) ?? theme.palettes[0];
}

/** Text as one clean line: no characters XML 1.0 forbids, no line breaks. `trim: false` keeps edge spaces. */
export function clean(s: string, trim = true): string {
  const line = s
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g, '')
    .replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, '')
    .replace(/\s+/g, ' ');
  return trim ? line.trim() : line;
}

export const xml = (s: string) =>
  clean(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

/** A guess at a character's width in em: nothing is measured, so wide scripts and emoji count double. */
const em = (c: string, bold: boolean) => (c.codePointAt(0)! >= 0x2e80 ? 1.05 : bold ? 0.64 : 0.6);

/** Cuts the text, by whole characters, so it fits `px` at this font size. */
export function fit(s: string, px: number, size: number, bold = false): string {
  const chars = [...clean(s)];
  const width = (cs: string[]) => cs.reduce((w, c) => w + em(c, bold) * size, 0);
  if (width(chars) <= px) return chars.join('');
  while (chars.length && width(chars) + size > px) chars.pop();
  return chars.join('').trimEnd() + '…';
}

/**
 * Breaks the text into at most `max` lines that fit `px`, at spaces; the last line is cut (`fit`) when the text
 * is longer. A word wider than a line is cut too.
 */
export function wrap(s: string, px: number, size: number, max = 2): string[] {
  const words = clean(s).split(' ');
  const lines: string[] = [];
  while (words.length && lines.length < max - 1) {
    let n = 1;
    while (n < words.length && textWidth(words.slice(0, n + 1).join(' '), size) <= px) n++;
    if (textWidth(words.slice(0, n).join(' '), size) > px) break;
    lines.push(words.splice(0, n).join(' '));
  }
  const rest = words.join(' ');
  return rest ? [...lines, fit(rest, px, size)] : lines;
}

/** A card's accessible name, kept short. */
const cut = (s: string) => [...s].slice(0, 300).join('');
const textWidth = (s: string, size: number) => [...s].reduce((w, c) => w + em(c, false) * size, 0);
const upper = (s: string) => clean(s).toUpperCase();

type Paint = (role: Role) => string;

/** `own` replaces a role's colours: a part the person coloured (look.colors). */
function painter(tokens: ColorTokens, own: Partial<Record<Role, readonly [string?, string?]>>): Paint {
  return (role) => {
    const [fill, stroke] = ROLES[role] as readonly [Token?, Token?];
    const [ownFill, ownStroke] = own[role] ?? [];
    const line = ownStroke ?? (stroke && tokens[stroke]);
    return ` class="${role}" fill="${ownFill ?? (fill ? tokens[fill] : 'none')}"${line ? ` stroke="${line}"` : ''}`;
  };
}

/** What every card of one config and mode draws with. */
type Ctx = {
  skin: Skin;
  paint: Paint;
  /** The corner of a small shape (a chip, a tile): the look's radius, capped. */
  rx: number;
  /** The theme's own choices (look.themeOptions), defaults filled in. */
  opts: Record<string, string | boolean>;
  /** Fades and lifts `inner` in, `step` beats after the card shows. Unchanged with look.motion "none". */
  rise: (step: number, inner: string) => string;
  /** Grows `inner` from its left edge (`x`) or its top (`y`), `step` beats after the card shows. */
  grow: (axis: 'x' | 'y', step: number, inner: string) => string;
};
type Card = {
  label: string;
  height: number;
  body: (c: Ctx) => string;
  /** Drawn under the body, cut to the card's corners. */
  under?: (c: Ctx) => string;
  /** Where the theme's own part starts: under the scene, when the card has one. */
  top?: number;
  defs?: string;
  css?: string;
};

/**
 * The entrance every card plays once when it loads: rows rise in one after another, bars and the timeline grow.
 * The resting state is the drawn one: the rules only move from hidden, so with no animation (reduced motion, or a
 * viewer that runs no CSS) the card is whole. Every moving group has class `w`, which the reduced-motion rule stops.
 */
const MOTION =
  '.a{animation:a .6s ease-out both}@keyframes a{from{opacity:0;transform:translateY(8px)}}' +
  '.b,.c{transform-box:fill-box;animation:b .8s ease-out both}.b{transform-origin:left}' +
  '.c{transform-origin:top;animation-name:c}@keyframes b{from{transform:scaleX(0)}}@keyframes c{from{transform:scaleY(0)}}';
const STILL = '@media (prefers-reduced-motion: reduce){.w{animation:none}}';

/** Midnight's light from the top: how much accent lies over the page colour. Text must pass AA on the strongest. */
export const SPOTLIGHT: Record<string, number> = { soft: 0.1, strong: 0.16, off: 0 };
// Midnight's sparks: x, y, size and opacity. "some" draws the first seven.
const SPARKS = [
  [706, 22, 3, 0.9],
  [742, 40, 2, 0.6],
  [778, 18, 3, 0.75],
  [800, 52, 2, 0.5],
  [668, 36, 2, 0.45],
  [758, 66, 3, 0.35],
  [812, 30, 2, 0.8],
  [690, 58, 2, 0.6],
  [726, 76, 2, 0.3],
  [786, 84, 3, 0.4],
  [646, 20, 2, 0.5],
  [808, 100, 2, 0.3],
  [770, 44, 2, 0.7],
  [716, 50, 3, 0.4]
] as const;

/**
 * One card as a file, in the picked theme's look. A look with a fixed mode draws the light and the dark file
 * alike, in that mode: its site shows that mode to every visitor.
 */
/** The colours a card file of this mode draws with: a look with a fixed mode draws both files in that mode. */
function cardTokens(config: PortfolioConfig, mode: Mode): { palette: Palette; shown: Mode; tokens: ColorTokens } {
  const palette = cardPalette(config);
  const shown = config.look.mode === 'system' ? mode : config.look.mode;
  return { palette, shown, tokens: palette[shown] };
}

function svg(config: PortfolioConfig, mode: Mode, card: Card): string {
  const { look } = config;
  const { palette, shown, tokens } = cardTokens(config, mode);
  const skin = skinOf(config);
  // The person's own colour for a part, moved until text in it passes AA on the palette's pages (as on the site).
  const ink = (pick?: string) => (pick ? partInk(pick, [palette], shown) : undefined);
  const animate = look.motion !== 'none';
  const moved = (cls: string, step: number, inner: string) =>
    animate
      ? `<g class="w ${cls}" style="animation-delay:${Math.round((0.1 + step * 0.08) * 100) / 100}s">${inner}</g>`
      : inner;
  const [title, tag] = [ink(look.colors?.title), ink(look.colors?.tag)];
  const c: Ctx = {
    skin,
    paint: painter(tokens, {
      ...(title && { hd: [title], mark: [title] }),
      ...(tag && { tag: [tag], chip: [undefined, tag] })
    }),
    rx: Math.min(RADIUS[look.radius], 14),
    opts: themeOptionValues(look.themeOptions, skin),
    rise: (step, inner) => moved('a', step, inner),
    grow: (axis, step, inner) => moved(axis === 'x' ? 'b' : 'c', step, inner)
  };
  const css = (card.css ?? '') + (animate ? MOTION : '');
  const label = xml(card.label);
  const h = card.height;
  const rx = RADIUS[look.radius];
  const top = card.top ?? 0;
  let [defs, under] = [card.defs ?? '', card.under?.(c) ?? ''];
  if (skin === 'forge') {
    const light = SPOTLIGHT[String(c.opts.spotlight)] ?? 0;
    if (light) {
      defs +=
        `<radialGradient id="s" cx="0.5" cy="0" r="0.75"><stop offset="0" stop-color="${tokens.accent}" stop-opacity="${light}"/>` +
        `<stop offset="1" stop-color="${tokens.accent}" stop-opacity="0"/></radialGradient>`;
      under += `<rect y="${top}" width="${WIDTH}" height="${Math.min(h - top, 240)}" fill="url(#s)"/>`;
    }
    if (c.opts.sparks !== 'none')
      under += SPARKS.slice(0, c.opts.sparks === 'many' ? 14 : 7)
        .map(
          ([x, y, size, o]) =>
            `<rect x="${x}" y="${top + y}" width="${size}" height="${size}" opacity="${o}"${c.paint('ac')}/>`
        )
        .join('');
  }
  // Studio's poster has a thick ink edge; the others a hairline in the border colour.
  const [inset, weight, role] = skin === 'studio' ? ([1.5, 3, 'poster'] as const) : ([0.5, 1, 'edge'] as const);
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${h}" viewBox="0 0 ${WIDTH} ${h}" role="img" aria-label="${label}" font-family="${FONT[skin]}">` +
    `<title>${label}</title>` +
    (css ? `<style>${css}${STILL}</style>` : '') +
    `<defs><clipPath id="c"><rect width="${WIDTH}" height="${h}" rx="${rx}"/></clipPath>${defs}</defs>` +
    `<rect width="${WIDTH}" height="${h}" rx="${rx}"${c.paint('card')}/>` +
    (under ? `<g clip-path="url(#c)">${under}</g>` : '') +
    card.body(c) +
    `<rect x="${inset}" y="${inset}" width="${WIDTH - 2 * inset}" height="${h - 2 * inset}" rx="${Math.max(0, rx - inset)}" stroke-width="${weight}"${c.paint(role)}/>` +
    `</svg>`
  );
}

/**
 * Text in Midnight's pixel capitals (the name plate's letters), each pixel `px` wide. Empty when the theme or
 * its `nameplate` choice is another, a letter is not in the plate's set, or the text is too long: the caller
 * then writes plain text.
 */
function pixels(c: Ctx, text: string, x: number, y: number, px: number, role: Role): string {
  if (c.skin !== 'forge' || c.opts.nameplate !== 'pixel' || namePlateUnknown(text).length) return '';
  const plate = namePlatePath(text);
  if (px < 2 || plate.width * px > LINE) return '';
  return `<path transform="translate(${x} ${y}) scale(${px})" shape-rendering="crispEdges" d="${plate.d}"${c.paint(role)}/>`;
}

/** A card's title, in the theme's own hand. Every one ends above y = 60. */
function heading(c: Ctx, title: string): string {
  const { paint } = c;
  if (c.skin === 'terminal')
    return (
      `<text x="${PAD}" y="40" font-size="16"><tspan${paint('ln')}>$</tspan>` +
      `<tspan dx="10" font-weight="700"${paint('hd')}>${xml(fit(title, LINE - 24, 16))}</tspan></text>` +
      `<rect x="${PAD}" y="52" width="${LINE}" height="1"${paint('rule')}/>`
    );
  if (c.skin === 'paper') {
    const rule = { hair: 1, medium: 2, heavy: 3 }[String(c.opts.rule)] ?? 1;
    return (
      `<text x="${PAD}" y="38" font-size="14" font-weight="700" letter-spacing="2"${paint('hd')}>${xml(fit(upper(title), LINE / 1.4, 14, true))}</text>` +
      `<rect x="${PAD}" y="48" width="${LINE}" height="${rule}"${paint('hd')}/>`
    );
  }
  if (c.skin === 'studio')
    return (
      `<rect x="${PAD}" y="24" width="18" height="18"${paint('mark')}/>` +
      `<text x="${PAD + 28}" y="40" font-size="19" font-family="${HEAVY}" font-weight="900"${paint('hd')}>${xml(fit(upper(title), (LINE - 28) / 1.3, 19, true))}</text>`
    );
  return (
    (pixels(c, title, PAD, 26, 2, 'hd') ||
      `<text x="${PAD}" y="40" font-size="18" font-weight="700"${paint('hd')}>${xml(fit(title, LINE, 18, true))}</text>`) +
    `<rect x="${PAD}" y="50" width="32" height="3" rx="1.5"${paint('mark')}/>`
  );
}

/** The scene's height in the header card: the built-in scenes are 3:1, so the whole picture shows. */
const SCENE = WIDTH / 3;

function seeded(seed: number) {
  return () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32;
}
const n1 = (n: number) => Math.round(n * 10) / 10;

// Each weather's two layers: how many shapes, the seconds one fall of the scene's height takes, the sideways
// drift over that fall, the size and the opacity. Slow on purpose: a README is read, not watched.
const LAYERS: Record<Exclude<SceneWeather['effect'], 'mist'>, [number, number, number, number, number][]> = {
  snow: [
    [16, 16, 20, 2.4, 0.9],
    [22, 26, -12, 1.4, 0.6]
  ],
  leaves: [
    [12, 18, 70, 5.5, 0.9],
    [14, 27, 40, 4, 0.7]
  ],
  rain: [
    [26, 2.6, -60, 16, 0.5],
    [30, 3.6, -60, 10, 0.3]
  ],
  embers: [
    [12, 14, 26, 1.8, 0.9],
    [16, 22, -18, 1.1, 0.6]
  ]
};
// Mist: three soft banks (centre, radii, seconds for one drift).
const MIST = [
  [180, 200, 260, 46, 26],
  [560, 150, 300, 40, 34],
  [760, 240, 240, 50, 30]
] as const;

/**
 * The scene's weather as plain shapes, placed from a fixed seed so the same config gives the same file. Each
 * layer is drawn twice, one scene height apart, and moves as one group by exactly that far, so the loop has no
 * seam. Without `animate` (look.motion "none") there is no rule and the shapes stand still; a visitor who asks
 * for reduced motion gets the same still picture from the card's media rule (`STILL`). CSS only: an image runs no script.
 */
function weather({ effect, ink }: SceneWeather, animate: boolean) {
  if (effect === 'mist') {
    const css =
      MIST.map((m, i) => `.m${i}{animation:m ${m[4]}s ease-in-out -${i * 7}s infinite alternate}`).join('') +
      '@keyframes m{from{transform:translateX(-50px)}to{transform:translateX(50px)}}';
    return {
      css: animate ? css : '',
      defs: `<radialGradient id="m"><stop offset="0" stop-color="${ink}" stop-opacity="0.5"/><stop offset="1" stop-color="${ink}" stop-opacity="0"/></radialGradient>`,
      body: MIST.map(
        ([cx, cy, rx, ry], i) => `<ellipse class="w m${i}" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#m)"/>`
      ).join('')
    };
  }
  const random = seeded(effect.length * 7919);
  const dir = effect === 'embers' ? -1 : 1;
  let [css, body] = ['', ''];
  LAYERS[effect].forEach(([count, seconds, dx, size, alpha], i) => {
    let shapes = '';
    for (let k = 0; k < count; k++) {
      const x = random() * (WIDTH + 2 * Math.abs(dx)) - Math.abs(dx);
      const [y, turn, grow] = [random() * SCENE, Math.round(random() * 180), 0.7 + random() * 0.3];
      for (const [px, py] of [
        [n1(x), n1(y)],
        [n1(x - dx), n1(y - dir * SCENE)]
      ] as const)
        shapes +=
          effect === 'rain'
            ? `<path d="M${px} ${py}l${n1((size * dx) / SCENE)} ${size}"/>`
            : effect === 'leaves'
              ? `<ellipse cx="${px}" cy="${py}" rx="${size}" ry="${n1(size * 0.45)}" transform="rotate(${turn} ${px} ${py})"/>`
              : `<circle cx="${px}" cy="${py}" r="${n1(size * grow)}"/>`;
    }
    const paint =
      effect === 'rain' ? `fill="none" stroke="${ink}" stroke-width="1.2" stroke-linecap="round"` : `fill="${ink}"`;
    body += `<g class="w w${i}" opacity="${alpha}" ${paint}>${shapes}</g>`;
    css += `.w${i}{animation:w${i} ${seconds}s linear infinite}@keyframes w${i}{to{transform:translate(${dx}px,${n1(dir * SCENE)}px)}}`;
  });
  return { css: animate ? css : '', defs: '', body };
}

/** A built-in hero scene for the header card: a small JPEG data URL (scenes.ts) and its weather, when it has one. */
export type CardScene = { jpeg: string; weather?: SceneWeather };

const HEAD: Record<Skin, number> = { classic: 140, terminal: 152, forge: 140, paper: 140, studio: 140 };

/** The name and headline in the theme's own hand, `y` down from the card's top. */
function nameplate(c: Ctx, name: string, line: string, y: number, bar: boolean): string {
  const { paint } = c;
  const clip = (inner: string) => `<g clip-path="url(#c)">${inner}</g>`;
  if (c.skin === 'terminal') {
    // A window bar, then the prompt asking who this is, the answer, and the cursor after the last line.
    const prompt = xml(String(c.opts.prompt));
    const [last, size, base] = line ? [fit(line, LINE - 20, 15), 15, y + 130] : [fit(name, LINE - 20, 30), 30, y + 102];
    const [w, h, drop] =
      { block: [9, size + 2, 0], bar: [2, size + 2, 0], underline: [9, 2, size] }[String(c.opts.cursor)] ?? [];
    return (
      clip(`<rect x="0" y="${y}" width="${WIDTH}" height="30"${paint('bar')}/>`) +
      [20, 38, 56].map((x) => `<circle cx="${x}" cy="${y + 15}" r="4.5"${paint('rule')}/>`).join('') +
      `<text x="76" y="${y + 19.5}" font-size="12"${paint('bt')}>${prompt}: ~</text>` +
      `<text x="${PAD}" y="${y + 62}" font-size="14"><tspan${paint('ln')}>${prompt}:~$</tspan><tspan dx="9"${paint('fg')}>whoami</tspan></text>` +
      `<text x="${PAD}" y="${y + 102}" font-size="30" font-weight="700"${paint('fg')}>${xml(fit(name, LINE - 20, 30))}</text>` +
      (line ? `<text x="${PAD}" y="${y + 130}" font-size="15"${paint('mu')}>${xml(last)}</text>` : '') +
      (w
        ? `<rect x="${Math.ceil(PAD + textWidth(last, size) + 8)}" y="${base - size + 3 + drop!}" width="${w}" height="${h}"${paint('ac')}/>`
        : '')
    );
  }
  if (c.skin === 'paper')
    // A masthead: a double rule, the name centred in serif, the headline in italic, a hair rule to close.
    return (
      `<rect x="${PAD}" y="${y + 16}" width="${LINE}" height="3"${paint('fg')}/>` +
      `<rect x="${PAD}" y="${y + 22}" width="${LINE}" height="1"${paint('fg')}/>` +
      `<text x="${WIDTH / 2}" y="${y + (line ? 74 : 84)}" font-size="36" font-weight="700" text-anchor="middle"${paint('fg')}>${xml(fit(name, LINE, 36, true))}</text>` +
      (line
        ? `<text x="${WIDTH / 2}" y="${y + 104}" font-size="17" font-style="italic" text-anchor="middle"${paint('mu')}>${xml(fit(line, LINE, 17))}</text>`
        : '') +
      `<rect x="${PAD}" y="${y + 124}" width="${LINE}" height="1"${paint('fg')}/>`
    );
  if (c.skin === 'studio')
    // A poster tile in the accent, the name in heavy capitals.
    return (
      clip(`<rect x="0" y="${y}" width="${WIDTH}" height="${HEAD.studio}"${paint('tile')}/>`) +
      `<text x="${PAD}" y="${y + (line ? 80 : 92)}" font-size="44" font-family="${HEAVY}" font-weight="900"${paint('on')}>${xml(fit(upper(name), LINE / 1.3, 44, true))}</text>` +
      (line
        ? `<text x="${PAD}" y="${y + 112}" font-size="17" font-weight="700"${paint('on')}>${xml(fit(line, LINE, 17, true))}</text>`
        : '')
    );
  if (c.skin === 'forge') {
    // The pixel name plate, at least 3 px a pixel; a longer or non-Latin name is plain text.
    const px = Math.min(5, Math.floor(LINE / namePlatePath(name).width));
    return (
      ((px >= 3 && pixels(c, name, PAD, y + 30, px, 'fg')) ||
        `<text x="${PAD}" y="${y + 64}" font-size="34" font-weight="700"${paint('fg')}>${xml(fit(name, LINE, 34, true))}</text>`) +
      (bar ? `<rect x="${PAD}" y="${y + 80}" width="48" height="3" rx="1.5"${paint('ac')}/>` : '') +
      (line ? `<text x="${PAD}" y="${y + 112}" font-size="17"${paint('mu')}>${xml(fit(line, LINE, 17))}</text>` : '')
    );
  }
  // Without the bar the name starts at the card's edge.
  const x = bar ? 48 : PAD;
  const text = WIDTH - x - PAD;
  return (
    (bar ? `<rect x="${PAD}" y="${y + 28}" width="6" height="84" rx="3"${paint('ac')}/>` : '') +
    `<text x="${x}" y="${y + (line ? 72 : 84)}" font-size="34" font-weight="700"${paint('fg')}>${xml(fit(name, text, 34, true))}</text>` +
    (line ? `<text x="${x}" y="${y + 106}" font-size="18"${paint('mu')}>${xml(fit(line, text, 18))}</text>` : '')
  );
}

/**
 * The name and headline. With a scene, the hero's picture is on top and its weather moves over it; with a game
 * (and no scene, as on the site), a short loop of that game in the palette's colours.
 */
export function headerCard(config: PortfolioConfig, mode: Mode, scene?: CardScene, game?: GameId): string {
  const { name, headline } = config.profile;
  const line = clean(headline);
  const animate = config.look.motion !== 'none';
  const play =
    !scene && game
      ? gameClip(
          game,
          cardTokens(config, mode).tokens,
          animate,
          cardTokens(config, mode).shown,
          MONO,
          xml(fit(clean(name), 84, 13, true)),
          paletteVars(config, cardTokens(config, mode).shown)
        )
      : undefined;
  const top = scene ? SCENE : play ? (play.height ?? SCENE) : 0;
  const sky = scene?.weather && weather(scene.weather, animate);
  return svg(config, mode, {
    label: line ? `${name}: ${line}` : name,
    height: top + HEAD[skinOf(config)],
    top,
    css: sky?.css ?? play?.css,
    defs: sky?.defs,
    // The inner <svg> cuts the weather to the picture; the card's own clip rounds the corners.
    under: scene
      ? (c) =>
          `<svg width="${WIDTH}" height="${SCENE}" viewBox="0 0 ${WIDTH} ${SCENE}">` +
          `<image href="${scene.jpeg}" width="${WIDTH}" height="${SCENE}" preserveAspectRatio="xMidYMid slice"/>` +
          (sky?.body ?? '') +
          `</svg><rect y="${SCENE}" width="${WIDTH}" height="1"${c.paint('rule')}/>`
      : play
        ? (c) =>
            `<svg width="${WIDTH}" height="${top}" viewBox="0 0 ${WIDTH} ${top}">${play.body}</svg>` +
            `<rect y="${top}" width="${WIDTH}" height="1"${c.paint('rule')}/>`
        : undefined,
    body: (c) => c.rise(0, nameplate(c, clean(name), line, top, config.readme?.bar !== false))
  });
}

const CHIP = { size: 13, height: 28, pad: 12, gap: 8, rows: 6, top: 72 };

/** Places chips in rows; undefined when they need more rows than the card has. */
function placeChips(labels: string[]) {
  const out: { x: number; y: number; w: number; label: string }[] = [];
  let [x, row] = [PAD, 0];
  for (const label of labels) {
    const w = Math.ceil(textWidth(label, CHIP.size) + 2 * CHIP.pad);
    if (x + w > WIDTH - PAD && x > PAD) [x, row] = [PAD, row + 1];
    if (row >= CHIP.rows) return undefined;
    out.push({ x, y: CHIP.top + row * (CHIP.height + CHIP.gap), w, label });
    x += w + CHIP.gap;
  }
  return out;
}

export function skillsCard(config: PortfolioConfig, mode: Mode, title: string, names: string[]): string {
  const labels = names.map((n) => fit(n, 300, CHIP.size));
  // Drop skills from the end until they and a "+N more" chip fit.
  let chips = placeChips(labels);
  for (let k = labels.length - 1; !chips && k >= 0; k--)
    chips = placeChips([...labels.slice(0, k), `+${labels.length - k} more`]);
  const placed = chips ?? [];
  const bottom = Math.max(...placed.map((c) => c.y + CHIP.height), CHIP.top);
  return svg(config, mode, {
    label: cut(`${title}: ${names.map((s) => clean(s)).join(', ')}`),
    height: bottom + PAD,
    body: (c) =>
      heading(c, title) +
      placed
        .map((p, i) =>
          c.rise(
            i * 0.25,
            `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${CHIP.height}" rx="${c.rx}"${c.paint('chip')}/>` +
              `<text x="${p.x + p.w / 2}" y="${p.y + 18.5}" font-size="${CHIP.size}" text-anchor="middle"${c.paint('tag')}>${xml(p.label)}</text>`
          )
        )
        .join('')
  });
}

export function statsCard(
  config: PortfolioConfig,
  mode: Mode,
  title: string,
  items: { label: string; number: number; suffix?: string }[]
): string {
  const cols = Math.min(4, items.length);
  // Studio: each number on its own accent tile.
  const tiles = skinOf(config) === 'studio';
  const [gap, inset] = tiles ? [8, 12] : [0, 0];
  const cell = (LINE + gap) / cols;
  const room = cell - gap - 2 * inset - (tiles ? 0 : 16);
  // The number as the site writes it (stats/count-up.tsx); a long one gets smaller type, never cut. The label
  // takes two lines before it is cut.
  const shown = items.map((i) => {
    const value = String(i.number) + clean(i.suffix ?? '');
    return {
      value,
      label: clean(i.label),
      lines: wrap(i.label, room, 13),
      size: Math.min(30, Math.floor(room / (textWidth(value, 1) * 1.07)))
    };
  });
  // Every row is as tall as its longest label.
  const rows = Array.from({ length: Math.ceil(items.length / cols) }, (_, r) =>
    Math.max(...shown.slice(r * cols, r * cols + cols).map((s) => s.lines.length))
  );
  const rowY = rows.map((_, r) => 72 + rows.slice(0, r).reduce((h, n) => h + 68 + 16 * n, 0));
  return svg(config, mode, {
    label: cut(`${title}: ${shown.map((s) => `${s.value} ${s.label}`).join(', ')}`),
    height: rowY.at(-1)! + 68 + 16 * rows.at(-1)! + (tiles ? 8 : 0),
    body: (c) =>
      heading(c, title) +
      shown
        .map((s, i) => {
          const r = Math.floor(i / cols);
          const x = PAD + (i % cols) * cell;
          const y = rowY[r]!;
          return c.rise(
            i,
            (tiles
              ? `<rect x="${x}" y="${y}" width="${cell - gap}" height="${60 + 16 * rows[r]!}" rx="${c.rx}"${c.paint('tile')}/>`
              : '') +
              `<text x="${x + inset}" y="${y + 32}" font-size="${s.size}" font-weight="700"${c.paint(tiles ? 'on' : 'ln')}>${xml(s.value)}</text>` +
              c.grow(
                'x',
                i + 2,
                `<rect x="${x + inset}" y="${y + 40}" width="24" height="2"${c.paint(tiles ? 'on' : 'ac')}/>`
              ) +
              `<text x="${x + inset}" y="${y + 60}" font-size="13"${c.paint(tiles ? 'on' : 'mu')}>` +
              s.lines.map((l, k) => `<tspan x="${x + inset}" dy="${k ? 16 : 0}">${xml(l)}</tspan>`).join('') +
              `</text>`
          );
        })
        .join('')
  });
}

const PROJECTS = { max: 6, row: 80, top: 68 };

export function projectsCard(
  config: PortfolioConfig,
  mode: Mode,
  title: string,
  items: { title: string; role: string; description?: string; skills: string[] }[]
): string {
  const shown = items.slice(0, PROJECTS.max);
  const more = items.length - shown.length;
  const line = LINE;
  const end = PROJECTS.top + shown.length * PROJECTS.row;
  return svg(config, mode, {
    label: cut(`${title}: ${items.map((p) => clean(p.title)).join(', ')}`),
    height: end + (more > 0 ? 28 : 0) + 8,
    body: (c, paint = c.paint) =>
      heading(c, title) +
      shown
        .map((p, i) => {
          const y = PROJECTS.top + i * PROJECTS.row;
          const name = fit(p.title, line * 0.6, 15, true);
          const role = clean(p.role);
          const roleText = role ? fit(`· ${role}`, line - textWidth(name, 15) * 1.07 - 8, 13) : '';
          const skills = p.skills
            .map((s) => clean(s))
            .filter(Boolean)
            .join(' · ');
          return c.rise(
            i,
            (i ? `<rect x="${PAD}" y="${y - 2}" width="${line}" height="1"${paint('rule')}/>` : '') +
              `<text x="${PAD}" y="${y + 20}" font-size="15"><tspan font-weight="700"${paint('fg')}>${xml(name)}</tspan>` +
              (roleText ? `<tspan dx="8" font-size="13"${paint('mu')}>${xml(roleText)}</tspan>` : '') +
              `</text>` +
              (p.description
                ? `<text x="${PAD}" y="${y + 42}" font-size="13"${paint('mu')}>${xml(fit(p.description, line, 13))}</text>`
                : '') +
              (skills
                ? `<text x="${PAD}" y="${y + 62}" font-size="12"${paint('ln')}>${xml(fit(skills, line, 12))}</text>`
                : '')
          );
        })
        .join('') +
      (more > 0 ? `<text x="${PAD}" y="${end + 18}" font-size="13"${paint('mu')}>+${more} more</text>` : '')
  });
}

const TIMELINE = { max: 6, row: 58, top: 68, rail: PAD + 6 };

/** Jobs as a timeline: a rail that grows down, a dot for each role, the role and dates, then the company. */
export function experienceCard(
  config: PortfolioConfig,
  mode: Mode,
  title: string,
  items: { title: string; company: string; where: string; period: string }[]
): string {
  const shown = items.slice(0, TIMELINE.max);
  const more = items.length - shown.length;
  const end = TIMELINE.top + shown.length * TIMELINE.row;
  const x = TIMELINE.rail + 20;
  return svg(config, mode, {
    label: cut(`${title}: ${items.map((j) => `${clean(j.title)}, ${clean(j.company)}`).join('; ')}`),
    height: end + (more > 0 ? 28 : 0) + 8,
    body: (c, paint = c.paint) =>
      heading(c, title) +
      (shown.length > 1
        ? c.grow(
            'y',
            0,
            `<rect x="${TIMELINE.rail - 1}" y="${TIMELINE.top + 15}" width="2" height="${(shown.length - 1) * TIMELINE.row}"${paint('rule')}/>`
          )
        : '') +
      shown
        .map((j, i) => {
          const y = TIMELINE.top + i * TIMELINE.row;
          const period = fit(j.period, 180, 12);
          const room = WIDTH - PAD - x - textWidth(period, 12) - 16;
          const sub = [clean(j.company), clean(j.where)].filter(Boolean).join(' · ');
          return c.rise(
            i + 1,
            `<circle cx="${TIMELINE.rail}" cy="${y + 15}" r="5"${paint('mark')}/>` +
              `<text x="${x}" y="${y + 20}" font-size="15" font-weight="700"${paint('fg')}>${xml(fit(j.title, room, 15, true))}</text>` +
              (period
                ? `<text x="${WIDTH - PAD}" y="${y + 20}" font-size="12" text-anchor="end"${paint('mu')}>${xml(period)}</text>`
                : '') +
              (sub
                ? `<text x="${x}" y="${y + 40}" font-size="13"${paint('mu')}>${xml(fit(sub, WIDTH - PAD - x, 13))}</text>`
                : '')
          );
        })
        .join('') +
      (more > 0 ? `<text x="${x}" y="${end + 18}" font-size="13"${paint('mu')}>+${more} more</text>` : '')
  });
}

const SCHOOL = { max: 4, height: 84, gap: 12, top: 68, cert: 22, certs: 4 };

/** Schools as small cards, two a row, then certificates as lines. */
export function educationCard(
  config: PortfolioConfig,
  mode: Mode,
  title: string,
  schools: { school: string; degree: string; period: string }[],
  certificates: { title: string; by: string; date: string }[]
): string {
  const shown = schools.slice(0, SCHOOL.max);
  const more = schools.length - shown.length;
  const certs = certificates.slice(0, SCHOOL.certs);
  const certMore = certificates.length - certs.length;
  const w = (LINE - SCHOOL.gap) / 2;
  const boxes = Math.ceil(shown.length / 2) * (SCHOOL.height + SCHOOL.gap);
  const certTop = SCHOOL.top + boxes + (more > 0 ? 24 : 0);
  const end = certs.length
    ? certTop + 24 + (certs.length + (certMore > 0 ? 1 : 0)) * SCHOOL.cert
    : certTop - SCHOOL.gap;
  return svg(config, mode, {
    label: cut(
      `${title}: ${[
        ...schools.map((s) =>
          [s.school, s.degree]
            .map((t) => clean(t))
            .filter(Boolean)
            .join(', ')
        ),
        ...certificates.map((t) => clean(t.title))
      ].join('; ')}`
    ),
    height: end + 16,
    body: (c, paint = c.paint) =>
      heading(c, title) +
      shown
        .map((s, i) => {
          const x = PAD + (i % 2) * (w + SCHOOL.gap);
          const y = SCHOOL.top + Math.floor(i / 2) * (SCHOOL.height + SCHOOL.gap);
          const room = w - 32;
          return c.rise(
            i,
            `<rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${SCHOOL.height - 1}" rx="${c.rx}"${paint('edge')}/>` +
              `<text x="${x + 16}" y="${y + 28}" font-size="15" font-weight="700"${paint('fg')}>${xml(fit(s.school, room, 15, true))}</text>` +
              (s.degree
                ? `<text x="${x + 16}" y="${y + 50}" font-size="13"${paint('mu')}>${xml(fit(s.degree, room, 13))}</text>`
                : '') +
              (s.period
                ? `<text x="${x + 16}" y="${y + 70}" font-size="12"${paint('ln')}>${xml(fit(s.period, room, 12))}</text>`
                : '')
          );
        })
        .join('') +
      (more > 0
        ? `<text x="${PAD}" y="${SCHOOL.top + boxes + 8}" font-size="13"${paint('mu')}>+${more} more</text>`
        : '') +
      (certs.length
        ? c.rise(
            shown.length,
            `<text x="${PAD}" y="${certTop + 14}" font-size="13" font-weight="700"${paint('fg')}>Certificates</text>` +
              certs
                .map((t, i) => {
                  const by = [clean(t.by), clean(t.date)].filter(Boolean).join(', ');
                  const name = fit(t.title, LINE * 0.65, 13);
                  return (
                    `<text x="${PAD}" y="${certTop + 38 + i * SCHOOL.cert}" font-size="13"><tspan${paint('fg')}>${xml(name)}</tspan>` +
                    (by
                      ? `<tspan dx="8"${paint('mu')}>${xml(fit(by, LINE - textWidth(name, 13) - 8, 13))}</tspan>`
                      : '') +
                    `</text>`
                  );
                })
                .join('') +
              (certMore > 0
                ? `<text x="${PAD}" y="${certTop + 38 + certs.length * SCHOOL.cert}" font-size="13"${paint('mu')}>+${certMore} more</text>`
                : '')
          )
        : '')
  });
}
