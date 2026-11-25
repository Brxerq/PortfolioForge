// Test helpers for theme layouts (themed/<theme>/). A layout must keep every hook the builder and the style parts
// read; these check it against the kind's own Classic variant with the same content. Tests only: never imported by
// the site.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { Page, visitorConfig } from '@portfolioforge/engine';
import {
  STYLE_PARTS,
  type PortfolioConfig,
  type SectionKind,
  type StylePart,
  type ThemeId
} from '@portfolioforge/schema';
import { themes } from '@portfolioforge/themes';
import { registry } from '../index';
import { themed } from './index';

/** The `data-slot` each markup-bound style part keys on (docs/tokens.md, "Hooks a layout must keep"). */
export const PART_SLOTS: Partial<Record<StylePart, string>> = { card: 'panel', title: 'panel-title', tag: 'tag' };
/** The class each part keys on. */
export const PART_CLASSES: Partial<Record<StylePart, string>> = {
  button: 'pf-btn',
  buttonHover: 'pf-btn',
  avatar: 'pf-avatar',
  avatarRing: 'pf-avatar'
};

/** The kind's demo content, or its defaults when the demo has no such section. */
export const demoContent = (kind: SectionKind) =>
  demoConfig.sections.find((s) => s.kind === kind)?.content ?? registry[kind]!.defaults;

/**
 * The page with one section of `kind` (id `x`) in `theme` (its defaults, first palette and fonts, as a visitor's
 * switch sets them), and a custom section `pf-end` after it. Returns the whole page and the markup of `x` alone.
 */
export function renderSection(
  theme: ThemeId,
  kind: SectionKind,
  variant: string,
  content: unknown = demoContent(kind)
) {
  const base: PortfolioConfig = theme === 'classic' ? demoConfig : visitorConfig(demoConfig, themes[theme]!);
  const config: PortfolioConfig = {
    ...base,
    sections: [
      { id: 'x', kind, variant, enabled: true, content },
      { id: 'pf-end', kind: 'custom', variant: 'classic', enabled: true, content: registry.custom!.defaults }
    ]
  };
  const page = renderToStaticMarkup(createElement(Page, { config, registry }));
  const start = page.indexOf('<section id="x"');
  const end = page.indexOf('<section id="pf-end"');
  expect(start, 'the section is drawn').toBeGreaterThan(-1);
  return { page, start, section: page.slice(start, end < 0 ? undefined : end) };
}

// Unique: a layout may mark one item twice (Classic's testimonials and writing do).
const items = (html: string) =>
  [...new Set([...html.matchAll(/data-pf-item="(\d+)"/g)].map((m) => Number(m[1])))].sort((a, b) => a - b);
const slots = (html: string) => new Set([...html.matchAll(/data-slot="([a-z-]+)"/g)].map((m) => m[1]));
const hasClass = (html: string, name: string) => new RegExp(`class="[^"]*\\b${name}\\b`).test(html);

const VOID = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'source',
  'track',
  'wbr'
]);
/**
 * True when an element with `data-classic` is still open at `at`: a real ancestor, not a closed earlier element.
 * React's static markup escapes `<` and `>` in text and attribute values, so every `<...>` here is a tag.
 */
export function underClassicRoot(html: string, at: number) {
  const open: boolean[] = [];
  for (const [, close, name, attrs] of html.slice(0, at).matchAll(/<(\/?)([a-zA-Z][\w-]*)([^>]*)>/g)) {
    if (close) open.pop();
    else if (!VOID.has(name!.toLowerCase()) && !attrs!.endsWith('/'))
      open.push(/\sdata-classic(?=[\s=/]|$)/.test(attrs!));
  }
  return open.includes(true);
}

/**
 * Checks that `theme`'s layout of `kind` (for `variant`) keeps the hooks of the kind's Classic variant:
 * - the section sits inside the shell root that carries `data-classic` (every look.style rule keys on it);
 * - the same `data-pf-item="<index>"` marks, each the item's index in the content list (Edit with AI on one item);
 * - for each part the theme draws (`Theme.parts`) among card, title and tag, the `data-slot` Classic draws for it
 *   (`panel`, `panel-title`, `tag`); `panel` also carries the entrance (`[data-slot="panel"] > *`);
 * - likewise `.pf-btn` (button, buttonHover) and `.pf-avatar` (avatar, avatarRing);
 * - the heading id the section is labelled by (`ctx.headingId`).
 * Runs with the demo content and with the kind's defaults, unless `content` is given.
 */
/** Layouts that draw no skills, so no tags, as their theme's reference: look.style.tag has nothing to reach there. */
const NO_TAGS: Partial<Record<ThemeId, SectionKind[]>> = { paper: ['experience', 'projects', 'showcase'] };

export function expectEditHooks(theme: ThemeId, kind: SectionKind, variant = 'classic', content?: unknown) {
  const def = registry[kind]!;
  const parts = themes[theme]?.parts ?? STYLE_PARTS;
  for (const c of content === undefined ? [demoContent(kind), def.defaults] : [content]) {
    const own = renderSection(theme, kind, variant, c);
    const classic = renderSection('classic', kind, variant, c);
    expect(
      underClassicRoot(own.page, own.start),
      `${theme} ${kind}: the section sits under the data-classic shell root`
    ).toBe(true);
    // A layout may show more items than Classic (which folds some behind "Show more"), never fewer, unless it folds
    // its own behind a closed "Show all" button (aria-expanded="false"), where a press shows the rest.
    const marked = items(own.section);
    const folds = /<button[^>]*aria-expanded="false"/.test(own.section);
    expect(
      folds ? [] : items(classic.section).filter((i) => !marked.includes(i)),
      `${theme} ${kind}: data-pf-item marks Classic has`
    ).toEqual([]);
    const has = slots(own.section);
    // Classic's "Show more" button is no part a layout must keep: a layout that shows every item has none.
    const unfolded = classic.section.replace(/<button[^>]*aria-expanded="(true|false)"[^>]*>/g, '');
    for (const part of parts) {
      const slot = PART_SLOTS[part];
      if (slot && slots(classic.section).has(slot) && !(part === 'tag' && NO_TAGS[theme]?.includes(kind)))
        expect(has.has(slot), `${theme} ${kind}: data-slot="${slot}" for look.style.${part}`).toBe(true);
      const name = PART_CLASSES[part];
      if (name && hasClass(unfolded, name))
        expect(hasClass(own.section, name), `${theme} ${kind}: .${name} for look.style.${part}`).toBe(true);
    }
    expect(own.section, `${theme} ${kind}: the heading id`).toContain('id="x-title"');
  }
}

/** The kinds `theme` has no own layout for yet: they draw the kind's own (Classic) variant. */
export const unmappedKinds = (theme: ThemeId): SectionKind[] =>
  (Object.keys(registry) as SectionKind[]).filter((kind) => !Object.keys(themed[theme]?.[kind] ?? {}).length);
