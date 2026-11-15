import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { Page, visitorConfig } from '@portfolioforge/engine';
import { STYLE_OPTIONS, STYLE_PARTS, type SectionKind } from '@portfolioforge/schema';
import { themes } from '@portfolioforge/themes';
import { registry } from '../../index';
import { terminal } from './index';
import { renderSection } from '../testing';
import { banner, barCells, period, shortHash } from './text';

const TIER1: SectionKind[] = [
  'hero',
  'about',
  'experience',
  'projects',
  'skills',
  'education',
  'socials',
  'contact',
  'stats'
];

describe('Terminal Tier 1 layouts', () => {
  it.each(TIER1)('%s has its own layout for every variant id', (kind) => {
    expect(Object.keys(terminal[kind] ?? {}).sort()).toEqual(Object.keys(registry[kind]!.variants).sort());
    const own = new Set(Object.values(registry[kind]!.variants).map((v) => v.Component));
    for (const layout of Object.values(terminal[kind]!)) expect(own.has(layout.Component)).toBe(false);
  });

  it('the four hero variants are four arrangements, each with its own command', () => {
    const labels = Object.values(terminal.hero!).map((l) => l.label);
    expect(new Set(labels).size).toBe(4);
    const seen = new Set<string>();
    for (const variant of ['classic', 'centered', 'split', 'editorial']) {
      const { section } = renderSection('terminal', 'hero', variant);
      expect(section).toContain(`data-arrange="${variant}"`);
      seen.add(section.match(/class="term-cmd-word">([^<]+)/)![1]!);
    }
    expect(seen.size).toBe(4);
  });

  // Wave 0 bug: the heading read "$ cat live sites (8).log". The count is ls's own "total" line now.
  it('the projects command holds no count', () => {
    const { section } = renderSection('terminal', 'projects', 'classic');
    const command = section.match(/class="term-cmd"[^>]*>(.*?)<\/bdi>/)?.[1] ?? '';
    expect(command.replace(/<[^>]+>/g, '')).toBe('$ ls -l projects/');
    expect(section).toMatch(/total \d+/);
  });

  it('draws a section as a command, then the title', () => {
    const { section } = renderSection('terminal', 'experience', 'classic');
    expect(section).toContain('class="term-cmd" aria-hidden="true"');
    expect(section).toContain('<h2 id="x-title"');
    // The title part (look.style.title) is the command line, where Terminal draws the title options.
    expect(section).toMatch(/class="term-cmd"[^>]*data-slot="panel-title"/);
  });

  // Right to left: the page mirrors (dir="rtl"), the commands stay left to right in a bdi, and the CSS uses logical
  // properties only.
  it('renders right to left with the commands kept left to right', () => {
    const base = visitorConfig(demoConfig, themes.terminal!);
    const config = { ...base, site: { ...base.site, language: 'ar' } };
    const page = renderToStaticMarkup(createElement(Page, { config, registry }));
    expect(page).toContain('<bdi dir="ltr" class="term-cmd"');
    // Real content in the page's language: the labels from the Arabic words, the person's jobs and projects.
    expect(page).toContain('الموقع: </span>');
    expect(page).toMatch(/المجموع \d+/);
    expect(page).toContain('الاستخدام:');
    const experience = page.slice(page.indexOf('data-kind="experience"'), page.indexOf('data-kind="projects"'));
    expect(experience.match(/data-pf-item=/g)?.length).toBeGreaterThan(1);
    expect(page).toContain('$</b> <span class="term-cmd-word">git</span> log');
    const css = readFileSync(new URL('../../../../themes/src/terminal/terminal.css', import.meta.url), 'utf8');
    expect(css).not.toMatch(/(margin|padding|border)-(left|right)\b|\b(left|right):/);
  });
});

describe('text helpers', () => {
  it('period writes content dates in the page language, and leaves free text alone', () => {
    expect(period('03.2024', 'en')).toBe('Mar 2024');
    expect(period('2024-03', 'en')).toBe('Mar 2024');
    expect(period('2024', 'en')).toBe('2024');
    expect(period('03.2024', 'ar')).toBe(
      new Intl.DateTimeFormat('ar', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(Date.UTC(2024, 2, 1))
    );
    expect(period('Spring 2024', 'en')).toBe('Spring 2024');
  });
  it('shortHash is 7 hex characters and stable', () => {
    expect(shortHash('Acme Labs\nDeveloper')).toMatch(/^[0-9a-f]{7}$/);
    expect(shortHash('a')).toBe(shortHash('a'));
    expect(shortHash('a')).not.toBe(shortHash('b'));
  });

  it('barCells is the share of the largest, by logarithm past 100 times', () => {
    expect(barCells(50, [50, 100])).toBe(5);
    expect(barCells(100, [50, 100])).toBe(10);
    expect(barCells(0, [0, 100])).toBe(0);
    // 1 against 1000: a plain share would be 0 cells; it shows at least one.
    expect(barCells(1, [1, 1000])).toBeGreaterThanOrEqual(1);
    expect(barCells(10, [1, 1000])).toBe(Math.round((Math.log10(11) / Math.log10(1001)) * 10));
  });

  it('banner draws latin names in three even lines, and gives up on others', () => {
    const lines = banner('Hassaan')!;
    expect(lines).toHaveLength(3);
    expect(lines.join('')).toMatch(/^[ █▀▄]+$/);
    expect(banner('حسان')).toBeNull();
    expect(banner('A'.repeat(15))).toBeNull();
  });
});

// look.style on Terminal's own page: each option is a rule in terminal.css, or a Classic rule whose target (a class or
// data-slot after the option's attribute) is on the page Terminal draws. Then the avatar ring: Terminal's avatar must
// not clip its own box (dashed and glow draw outside it) and draws its own spin ring.
describe('Terminal draws every look.style option on its own page', () => {
  const css = (file: string) =>
    readFileSync(new URL(file, import.meta.url), 'utf8')
      .replace(/\r\n/g, '\n')
      .replace(/\/\*[\s\S]*?\*\//g, '');
  const classic = css('../../../../themes/src/classic/classic.css');
  const terminalCss = css('../../../../themes/src/terminal/terminal.css');
  const page = renderToStaticMarkup(
    createElement(Page, { config: visitorConfig(demoConfig, themes.terminal!), registry })
  );
  const attr = (part: string) => `data-${part.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;
  const selectors = (source: string, key: string) =>
    source
      .split('{')
      .map((block) => block.split(/[};]/).pop()!.trim())
      .flatMap((sel) => sel.split(/,(?![^(]*\))/))
      .filter((sel) => sel.includes(key));
  const onPage = (sel: string, key: string) => {
    const after = sel.slice(sel.indexOf(key) + key.length);
    const hooks = [
      ...[...after.matchAll(/\.([\w-]+)/g)].map((m) => new RegExp(`class="[^"]*\\b${m[1]}\\b`)),
      ...[...after.matchAll(/\[data-slot='([\w-]+)'\]/g)].map((m) => new RegExp(`data-slot="${m[1]}"`))
    ];
    // No class or slot after the option: the rule keys on the root, an element or a runtime mark under [data-classic].
    return hooks.length === 0 ? page.includes('data-classic') : hooks.some((h) => h.test(page));
  };
  for (const part of STYLE_PARTS) {
    it.each(STYLE_OPTIONS[part].slice(1))(`${part}: %s`, (option) => {
      const key = `[${attr(part)}='${option}']`;
      const own = selectors(terminalCss, key).length > 0;
      expect(own || selectors(classic, key).some((sel) => onPage(sel, key)), key).toBe(true);
    });
  }
  it('the avatar box is not clipped, and spin draws its own ring', () => {
    const block = terminalCss.match(/\.term-avatar,\s*\.term-dither\) \{([^}]*)\}/)?.[1] ?? '';
    expect(block).not.toContain('overflow');
    expect(terminalCss).toMatch(/\[data-avatar-ring='spin'\][^{]*\.term-avatar::after \{[^}]*border:/);
    expect(page).toMatch(/class="pf-avatar term-avatar"/);
  });
});
