import type { PortfolioConfig } from '@portfolioforge/schema';
import { getTheme, type ColorTokens, type Palette } from '@portfolioforge/themes';

/** The width GitHub gives a README image on a desktop screen. */
const WIDTH = 840;
const PAD = 24;
const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
const MONO = "ui-monospace,SFMono-Regular,'Cascadia Code',Menlo,Consolas,monospace";
const RADIUS: Record<PortfolioConfig['look']['radius'], number> = { sharp: 0, soft: 8, round: 14, pill: 20 };

/**
 * Each paint role and the tokens it reads: [fill, stroke]. Text sits only on pairs the palettes must pass
 * (CONTRAST_PAIRS): fg and fg-muted on bg or surface, link on bg. Accent is for shapes, never text.
 */
const ROLES = {
  card: ['bg', 'border'],
  chip: ['surface', 'border'],
  rule: ['border'],
  fg: ['fg'],
  mu: ['fg-muted'],
  ln: ['link'],
  ac: ['accent']
} as const satisfies Record<string, readonly (keyof ColorTokens)[]>;
type Role = keyof typeof ROLES;
/** The text roles and the backdrops they sit on, for the contrast test. */
export const TEXT_ON = { fg: ['bg', 'surface'], mu: ['bg', 'surface'], ln: ['bg'] } as const;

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
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '')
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

/** A card's accessible name, kept short. */
const cut = (s: string) => [...s].slice(0, 300).join('');

const textWidth = (s: string, size: number) => [...s].reduce((w, c) => w + em(c, false) * size, 0);

type Paint = (role: Role) => string;

function painter(tokens: ColorTokens): Paint {
  return (role) => {
    const [fill, stroke] = ROLES[role] as readonly (keyof ColorTokens)[];
    return ` class="${role}" fill="${tokens[fill!]}"${stroke ? ` stroke="${tokens[stroke]}"` : ''}`;
  };
}

/** Dark colours for a page that follows the visitor's system. The attributes hold the colours without CSS. */
function darkCss(tokens: ColorTokens): string {
  const rules = (Object.keys(ROLES) as Role[])
    .map((role) => {
      const [fill, stroke] = ROLES[role] as readonly (keyof ColorTokens)[];
      return `.${role}{fill:${tokens[fill!]}${stroke ? `;stroke:${tokens[stroke]}` : ''}}`;
    })
    .join('');
  return `@media (prefers-color-scheme: dark){${rules}}`;
}

type Card = { label: string; height: number; body: (paint: Paint) => string };

function svg(config: PortfolioConfig, card: Card): string {
  const palette = cardPalette(config);
  const { mode, theme, radius } = config.look;
  const paint = painter(mode === 'dark' ? palette.dark : palette.light);
  const style = mode === 'system' ? `<style>${darkCss(palette.dark)}</style>` : '';
  const font = theme === 'terminal' ? MONO : SANS;
  const label = xml(card.label);
  const h = card.height;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${h}" viewBox="0 0 ${WIDTH} ${h}" role="img" aria-label="${label}" font-family="${font}">` +
    `<title>${label}</title>${style}` +
    `<rect x="0.5" y="0.5" width="${WIDTH - 1}" height="${h - 1}" rx="${RADIUS[radius]}"${paint('card')}/>` +
    card.body(paint) +
    `</svg>`
  );
}

const heading = (paint: Paint, title: string) =>
  `<text x="${PAD}" y="40" font-size="18" font-weight="700"${paint('fg')}>${xml(fit(title, WIDTH - 2 * PAD, 18, true))}</text>` +
  `<rect x="${PAD}" y="50" width="32" height="3" rx="1.5"${paint('ac')}/>`;

export function headerCard(config: PortfolioConfig): string {
  const { name, headline } = config.profile;
  const line = clean(headline);
  const text = WIDTH - 48 - PAD;
  return svg(config, {
    label: line ? `${name}: ${line}` : name,
    height: 140,
    body: (paint) =>
      `<rect x="${PAD}" y="28" width="6" height="84" rx="3"${paint('ac')}/>` +
      `<text x="48" y="${line ? 72 : 84}" font-size="34" font-weight="700"${paint('fg')}>${xml(fit(name, text, 34, true))}</text>` +
      (line ? `<text x="48" y="106" font-size="18"${paint('mu')}>${xml(fit(line, text, 18))}</text>` : '')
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

export function skillsCard(config: PortfolioConfig, title: string, names: string[]): string {
  const labels = names.map((n) => fit(n, 300, CHIP.size));
  // Drop skills from the end until they and a "+N more" chip fit.
  let chips = placeChips(labels);
  for (let k = labels.length - 1; !chips && k >= 0; k--)
    chips = placeChips([...labels.slice(0, k), `+${labels.length - k} more`]);
  const placed = chips ?? [];
  const bottom = Math.max(...placed.map((c) => c.y + CHIP.height), CHIP.top);
  return svg(config, {
    label: cut(`${title}: ${names.map((s) => clean(s)).join(', ')}`),
    height: bottom + PAD,
    body: (paint) =>
      heading(paint, title) +
      placed
        .map(
          (c) =>
            `<rect x="${c.x}" y="${c.y}" width="${c.w}" height="${CHIP.height}" rx="${CHIP.height / 2}"${paint('chip')}/>` +
            `<text x="${c.x + c.w / 2}" y="${c.y + 18.5}" font-size="${CHIP.size}" text-anchor="middle"${paint('fg')}>${xml(c.label)}</text>`
        )
        .join('')
  });
}

export function statsCard(
  config: PortfolioConfig,
  title: string,
  items: { label: string; number: number; suffix?: string }[]
): string {
  const cols = Math.min(4, items.length);
  const cell = (WIDTH - 2 * PAD) / cols;
  // The number as the site writes it (stats/count-up.tsx); a long one gets smaller type, never cut.
  const shown = items.map((i) => {
    const value = String(i.number) + clean(i.suffix ?? '');
    return { value, label: clean(i.label), size: Math.min(30, Math.floor((cell - 16) / (textWidth(value, 1) * 1.07))) };
  });
  return svg(config, {
    label: cut(`${title}: ${shown.map((s) => `${s.value} ${s.label}`).join(', ')}`),
    height: 72 + Math.ceil(items.length / cols) * 76 + 8,
    body: (paint) =>
      heading(paint, title) +
      shown
        .map((s, i) => {
          const x = PAD + (i % cols) * cell;
          const y = 72 + Math.floor(i / cols) * 76;
          return (
            `<text x="${x}" y="${y + 32}" font-size="${s.size}" font-weight="700"${paint('ln')}>${xml(s.value)}</text>` +
            `<text x="${x}" y="${y + 56}" font-size="13"${paint('mu')}>${xml(fit(s.label, cell - 16, 13))}</text>`
          );
        })
        .join('')
  });
}

const PROJECTS = { max: 6, row: 80, top: 68 };

export function projectsCard(
  config: PortfolioConfig,
  title: string,
  items: { title: string; role: string; description?: string; skills: string[] }[]
): string {
  const shown = items.slice(0, PROJECTS.max);
  const more = items.length - shown.length;
  const line = WIDTH - 2 * PAD;
  const end = PROJECTS.top + shown.length * PROJECTS.row;
  return svg(config, {
    label: cut(`${title}: ${items.map((p) => clean(p.title)).join(', ')}`),
    height: end + (more > 0 ? 28 : 0) + 8,
    body: (paint) =>
      heading(paint, title) +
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
          return (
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
