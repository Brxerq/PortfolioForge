import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { Page, visitorConfig } from '@portfolioforge/engine';
import { themes } from '@portfolioforge/themes';
import type { PortfolioConfig, SectionKind } from '@portfolioforge/schema';
import { registry } from '../../index';
import { demoContent, expectEditHooks } from '../testing';
import { tier2 } from './tier2';

const KINDS: SectionKind[] = [
  'activity',
  'testimonials',
  'clients',
  'open-source',
  'showcase',
  'writing',
  'services',
  'certificates',
  'custom',
  'gallery',
  'highlights',
  'blog'
];

/** Content with an item in every list, so each layout draws its rows (the demo leaves some kinds empty). */
const FULL: Partial<Record<SectionKind, unknown>> = {
  testimonials: { items: [{ name: 'Sara', company: 'Acme Labs', quote: 'Fast and careful.\nWould hire again.' }] },
  clients: {
    home: { label: 'Lahore', lat: 31.5, lon: 74.3 },
    places: [{ name: 'Berlin', lat: 52.5, lon: 13.4, description: 'A shop for Northwind.' }]
  },
  'open-source': {
    items: [
      {
        name: 'tiny-forms',
        href: 'https://example.com/hassaan/tiny-forms',
        description: 'Small form helpers.',
        language: 'TypeScript',
        page: 'https://example.com/tiny-forms'
      }
    ]
  },
  showcase: {
    items: Array.from({ length: 5 }, (_, i) => ({
      name: `Demo ${i + 1}`,
      href: `https://example.com/demo-${i + 1}`,
      kind: 'app',
      meta: 'Demo app · image to text',
      description: 'Reads a picture.',
      tags: ['Vision']
    }))
  },
  gallery: { ...(registry.gallery!.defaults as object), layout: 'carousel' }
};

function page(kind: SectionKind, language: string, content: unknown = FULL[kind] ?? demoContent(kind)) {
  const base = visitorConfig(demoConfig, themes.terminal!);
  const config: PortfolioConfig = {
    ...base,
    site: { ...base.site, language },
    sections: [{ id: 'x', kind, variant: 'classic', enabled: true, content }]
  };
  // Text assertions must not mistake a word inside encoded image bytes for console copy.
  return renderToStaticMarkup(createElement(Page, { config, registry })).replace(
    /href="data:image\/webp;base64,[^"]*"/g,
    ''
  );
}

describe('Terminal Tier 2 layouts', () => {
  it('maps every Tier 2 kind, none to a Classic component', () => {
    expect(Object.keys(tier2).sort()).toEqual([...KINDS].sort());
    for (const kind of KINDS) {
      const own = registry[kind]!.variants;
      for (const [variant, layout] of Object.entries(tier2[kind]!)) {
        expect(Object.keys(own)).toContain(variant);
        expect(layout.Component).not.toBe(own[variant]!.Component);
      }
    }
  });

  it.each(KINDS)('%s keeps the edit hooks, also with every list filled', (kind) => {
    expectEditHooks('terminal', kind);
    if (FULL[kind]) expectEditHooks('terminal', kind, 'classic', FULL[kind]);
  });

  it.each(KINDS)('%s draws an LTR command line and an Arabic heading, with logical classes only', (kind) => {
    const html = page(kind, 'ar');
    const at = html.indexOf('<section id="x"');
    const section = html.slice(at, html.indexOf('</section>', at));
    // The command stays left to right; the output follows the page.
    expect(section).toMatch(/<bdi dir="ltr" class="term-cmd"[^>]*><b>\$<\/b>/);
    // The heading is the kind's name in the page's language (the page's <html dir> comes from the app's root).
    expect(section).toMatch(/<h2[^>]*id="x-title"[^>]*>(?:(?!<\/h2>)[^])*[؀-ۿ](?:(?!<\/h2>)[^])*<\/h2>/);
    // Labels and month names come in the page's language; only commands stay as typed.
    const visible = section.replace(/<bdi dir="ltr" class="term-cmd"[^]*?<\/bdi>/g, '');
    for (const label of [
      'From:',
      'remote:',
      'NAME',
      'LANGUAGE',
      'DESCRIPTION',
      'PRICE:',
      'SEE ALSO:',
      'verify',
      'docs',
      'kind:',
      'Jan',
      'Feb'
    ])
      expect(visible, label).not.toContain(label);
    // No physical-side Tailwind classes: logical ones only.
    expect(section).not.toMatch(/class="[^"]*\b(ml|mr|pl|pr|left|right|text-left|text-right|border-l|border-r)-/);
  });

  // r1 verdict: no fake console blocks. Each kind is a timeline, a file tree or plain rows, never a made-up command output.
  it.each(KINDS)('%s draws no fake console output', (kind) => {
    const html = page(kind, 'en');
    const at = html.indexOf('<section id="x"');
    // Picture links are not drawn text: a scene's file is named <id>.webp.
    const section = html.slice(at, html.indexOf('</section>', at)).replace(/ (?:href|src)="[^"]*"/g, '');
    for (const fake of [
      'curl',
      'HTTP/',
      'man ',
      'gpg',
      'traceroute',
      'From:',
      'top -b',
      'remote:',
      '.webp',
      'ls -t',
      'gh repo',
      '--heatmap'
    ])
      expect(section, fake).not.toContain(fake);
    // One plain command per section: `$ cat <name>`, no `# Title` after it.
    expect(section).toMatch(/<b>\$<\/b> <span class="term-cmd-word">cat<\/span> [a-z0-9-]+<\/bdi>/);
    expect(section).not.toContain('term-title');
  });

  it('clients draws one plain row per place, with no home line above the list', () => {
    const html = page('clients', 'en');
    expect(html).not.toContain('Lahore');
    expect(html).toMatch(
      /class="term2-name"><bdi>Berlin<\/bdi><\/strong><span class="term-dim" dir="auto">A shop for Northwind\.<\/span>/
    );
  });

  it('uses logical properties only in tier2.css', () => {
    const css = readFileSync(join(import.meta.dirname, '../../../../themes/src/terminal/tier2.css'), 'utf8');
    expect(css).not.toMatch(/\b(margin|padding|border)-(left|right)\b|\b(left|right)\s*:|text-align:\s*(left|right)/);
  });
});
