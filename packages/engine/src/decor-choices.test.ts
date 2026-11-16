import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { Decor, SectionStyle, type PortfolioConfig } from '@portfolioforge/schema';
import { registry } from '@portfolioforge/sections';
import { themes } from '@portfolioforge/themes';
import { buildTokenCss, htmlAttributes, Page, visitorConfig } from './index';

/*
 * Every decor and SectionStyle choice draws something in every theme. Two halves:
 * 1. Each value of a choice gives a page that differs from every other value's (the <html> attributes, the token
 *    CSS and the markup), so the engine and the shells pass it on.
 * 2. Each value has a CSS rule that reaches the theme (unscoped, or scoped to that theme) and is not switched off
 *    there, or the theme's shell draws it itself (SHELL below, checked in the markup).
 * The values a saved page already holds and that draw nothing new on purpose (the "off" or start values) only
 * need the first half.
 */

const read = (url: URL) => readFileSync(fileURLToPath(url), 'utf8').replace(/\r\n/g, '\n');
const themesDir = new URL('../../themes/src/', import.meta.url);
const shared = [new URL('../../decor/src/decor.css', import.meta.url), new URL('./page.css', import.meta.url)].map(
  read
);
const themeCss = (id: string) =>
  readdirSync(new URL(`${id}/`, themesDir))
    .filter((f) => f.endsWith('.css'))
    .map((f) => read(new URL(`${id}/${f}`, themesDir)));

/** Innermost CSS rules as [selector, body], comments and at-rule wrappers dropped. */
function rulesOf(css: string): [string, string][] {
  const out: [string, string][] = [];
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const stack: number[] = [];
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '{') {
      stack.push(start);
      start = i + 1;
    } else if (text[i] === '}') {
      const open = start;
      start = stack.pop() ?? 0;
      const body = text.slice(open, i);
      if (!body.includes('{')) {
        const head = text.slice(text.lastIndexOf('}', open - 2) + 1, open - 1);
        const selector = head.slice(Math.max(head.lastIndexOf(';'), head.lastIndexOf('{')) + 1).trim();
        out.push([selector, body]);
      }
      start = i + 1;
    } else if (text[i] === ';' && stack.length === 0) start = i + 1;
  }
  return out;
}

/** The selectors (split at top-level commas) of every rule that can apply in `theme`. */
function rulesFor(theme: string) {
  const all = [...shared, ...themeCss('classic'), ...(theme === 'classic' ? [] : themeCss(theme))].flatMap(rulesOf);
  return all.flatMap(([selector, body]) =>
    selector
      .split(/,(?![^(]*\))/)
      .map((s) => s.trim())
      .filter((s) => [...s.matchAll(/data-theme='([a-z]+)'/g)].every((m) => m[1] === theme))
      .map((s) => [s, body] as const)
  );
}

type Choice = {
  name: string;
  values: readonly (string | number)[];
  /** The page with this value (and the part switched on, for a part's own settings). */
  set: (c: PortfolioConfig, v: string | number) => void;
  /**
   * CSS hooks the value is drawn by; any one that reaches the theme and is not off there counts. A pair is a
   * selector part and a text the rule's body must use, for a setting a layer passes on as a variable.
   */
  hooks?: (v: string | number) => (string | [string, string])[];
  /** Values that draw nothing new on purpose. */
  baseline?: readonly (string | number)[];
};

const on: Record<string, Partial<DecorConfig[keyof DecorConfig]>> = {
  frame: { variant: 'outline' },
  grid: { variant: 'lines' },
  rulers: { variant: 'both' },
  texture: { variant: 'noise' },
  nodes: { variant: 'dots' },
  pointer: { variant: 'spotlight' },
  background: { variant: 'image', image: { asset: 'builtin:pixel-scene-alpine-lake' } }
};
type DecorConfig = PortfolioConfig['decor'];
const decor =
  <K extends keyof DecorConfig>(part: K, patch: Partial<DecorConfig[K]>) =>
  (c: PortfolioConfig) => {
    c.decor[part] = { ...c.decor[part], ...patch };
  };
const variant = <K extends keyof DecorConfig>(part: K, cls: string, attr?: string): Choice => ({
  name: `decor.${part}.variant`,
  values: (Decor.shape[part].shape.variant as { options: readonly string[] }).options,
  set: (c, v) => decor(part, { variant: v, ...(v === 'image' && on.background) } as Partial<DecorConfig[K]>)(c),
  hooks: (v) => [`.${cls}-${v}`, ...(attr ? [`[${attr}='${v}']`] : [])],
  baseline: ['none', 'flat']
});
const setting = <K extends keyof DecorConfig>(
  part: K,
  key: string,
  values: readonly (string | number)[],
  uses: [string, string][]
): Choice => ({
  name: `decor.${part}.${key}`,
  values,
  set: (c, v) => decor(part, { ...on[part], [key]: v } as Partial<DecorConfig[K]>)(c),
  hooks: () => uses
});
const strength = (cls: string, own?: string): [string, string][] => [
  [cls, 'var(--decor-strength'],
  ...(own ? [['', `var(--${own}-i`] as [string, string]] : [])
];
const colour = (cls: string, own?: string): [string, string][] => [
  [cls, 'var(--decor-color'],
  ...(own ? [['', `var(--${own}-c`] as [string, string]] : [])
];
const style = (key: 'accent' | 'align' | 'density' | 'frame', values: readonly string[], hooks: Choice['hooks']) =>
  ({
    name: `sections[].style.${key}`,
    values: ['', ...values],
    set: (c, v) => {
      if (v) c.sections.find((s) => s.id === 'about')!.style = { [key]: v };
    },
    hooks,
    baseline: ['', 'left']
  }) satisfies Choice;
const styleOptions = (key: 'align' | 'density' | 'frame') =>
  (SectionStyle.shape[key].unwrap() as { options: readonly string[] }).options;

const CHOICES: Choice[] = [
  variant('frame', 'pf-frame', 'data-decor-frame'),
  setting('frame', 'intensity', [20, 50, 90], strength('.pf-frame-', 'frame')),
  setting('frame', 'color', ['border', 'accent', '#2d6a4f'], colour('.pf-frame-', 'frame')),
  variant('grid', 'pf-grid'),
  setting('grid', 'size', [24, 32, 48], [['.pf-grid', 'var(--grid-size']]),
  setting('grid', 'intensity', [20, 50, 90], strength('.pf-grid')),
  setting('grid', 'color', ['border', 'accent', '#2d6a4f'], colour('.pf-grid')),
  variant('rulers', 'pf-rulers', 'data-decor-rulers'),
  {
    ...setting('rulers', 'unit', ['px', 'cm'], []),
    hooks: (v) => [`[data-unit='${v}']`, `[data-decor-rulers-unit='${v}']`],
    baseline: ['px']
  },
  setting('rulers', 'intensity', [20, 50, 90], strength('.pf-rulers', 'rulers')),
  setting('rulers', 'color', ['border', 'accent', '#2d6a4f'], colour('.pf-rulers', 'rulers')),
  variant('texture', 'pf-texture', 'data-decor-texture'),
  setting('texture', 'intensity', [20, 50, 90], strength('.pf-texture')),
  variant('nodes', 'pf-nodes'),
  setting('nodes', 'intensity', [20, 50, 90], strength('.pf-nodes')),
  setting('nodes', 'color', ['border', 'accent', '#2d6a4f'], colour('.pf-nodes')),
  // pointer-fx.tsx reads data-pointer-strength for the magnetic pull and the trail; the spotlight is CSS.
  setting('pointer', 'intensity', [20, 50, 90], [['', 'var(--pointer-i']]),
  variant('background', 'pf-bg'),
  setting('background', 'blur', [0, 12], [['.pf-bg', 'var(--bg-blur']]),
  setting('background', 'dim', [0, 40], [['.pf-bg', 'var(--bg-dim']]),
  setting('background', 'intensity', [20, 50, 90], strength('.pf-bg')),
  // Its colours are in the token CSS (sectionAccentCss); the first half checks they reach the page.
  style('accent', ['#e11d48', '#0e7490'], undefined),
  style('align', styleOptions('align'), (v) => [`[data-align='${v}']`]),
  style('density', styleOptions('density'), (v) => [`.pf-section[data-density='${v}']`]),
  style('frame', styleOptions('frame'), (v) => [`[data-frame='${v}']`])
];

/** Parts a theme's shell draws itself, and the mark of it in the page. */
const SHELL: Record<string, Record<string, string>> = {
  classic: { 'decor.frame.variant=rails': 'guide-rails' },
  terminal: {
    'decor.frame.variant=rails': 'data-window',
    'decor.rulers.variant=top': 'term-ruler',
    'decor.rulers.variant=left': 'data-gutter',
    'decor.rulers.variant=both': 'data-gutter',
    'decor.texture.variant=scanlines': 'data-tube'
  },
  paper: { 'decor.texture.variant=grain': 'pp-grain' }
};

/*
 * Values a theme holds on purpose: they draw nothing there, and a rule must switch them off. Rails drew only in
 * Classic (its guide rails) and Terminal (its window) before every theme drew the decor; elsewhere the full-height
 * hatch runs through the full-width type, so a saved rails keeps its old look there: none.
 */
const HELD: Record<string, Record<string, string>> = {
  forge: { 'decor.frame.variant=rails': '.pf-frame-rails' },
  paper: { 'decor.frame.variant=rails': '.pf-frame-rails' },
  studio: { 'decor.frame.variant=rails': '.pf-frame-rails' }
};

for (const theme of Object.values(themes)) {
  const id = theme!.id;
  const base = visitorConfig(demoConfig, theme!);
  // A short page is enough: the decor is the same around every section.
  base.sections = base.sections.filter((s) => ['hero', 'about'].includes(s.id));
  const rules = rulesFor(id);
  const page = (c: PortfolioConfig) =>
    JSON.stringify(htmlAttributes(c)) +
    buildTokenCss(c) +
    renderToStaticMarkup(createElement(Page, { config: c, registry }));
  /** The hook has a rule that reaches the theme, and the theme does not switch it off (or draws it again itself). */
  const none = (body: string) => /^\s*display:\s*none;?\s*$/.test(body);
  const draws = (hook: string | [string, string]) => {
    // A setting's variable needs a rule that reads it; whether its part shows is the variant's own check.
    if (typeof hook !== 'string') return rules.some(([s, body]) => s.includes(hook[0]) && body.includes(hook[1]));
    const hits = rules.filter(([s]) => s.includes(hook));
    const own = hits.filter(([s]) => s.includes(`data-theme='${id}'`));
    if (own.some(([, body]) => none(body))) return own.some(([, body]) => !none(body));
    return hits.some(([, body]) => !none(body));
  };

  describe(`${theme!.label}: every decor and section style choice draws`, () => {
    for (const choice of CHOICES)
      it(choice.name, () => {
        const pages = choice.values.map((v) => {
          const c = structuredClone(base);
          choice.set(c, v);
          return page(c);
        });
        expect(new Set(pages).size, `${choice.values.join(', ')} each give a different page`).toBe(pages.length);
        if (!choice.hooks) return;
        choice.values.forEach((v, i) => {
          if (choice.baseline?.includes(v)) return;
          const held = HELD[id]?.[`${choice.name}=${v}`];
          if (held) return void expect(draws(held), `${v}: held, switched off in ${id}`).toBe(false);
          const shell = SHELL[id]?.[`${choice.name}=${v}`];
          if (shell) return void expect(pages[i], `${v}: drawn by the shell`).toContain(shell);
          const hooks = choice.hooks!(v);
          expect(
            hooks.some((h) => draws(h)),
            `${choice.name} ${v}: no rule for ${hooks.join(' or ')} reaches ${id}`
          ).toBe(true);
        });
      });
  });
}
