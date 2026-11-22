import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { Page } from '@portfolioforge/engine';
import { registry } from './index';
import { tokenExempt } from './token-exempt';

const here = import.meta.dirname;
// Tailwind's raw values: an arbitrary px font size, and a default palette colour (the same rules as themes.test.ts).
const TAILWIND_PX = /\btext-\[[\d.]+px\]/;
const TAILWIND_PALETTE =
  /\b(?:text|bg|border|fill|stroke|ring|from|via|to|outline|shadow|decoration|divide|caret|placeholder)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|black|white)\b/;

function filesIn(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? filesIn(join(dir, e.name)) : [join(dir, e.name)]
  );
}

for (const def of Object.values(registry)) {
  describe(`section ${def!.kind}`, () => {
    it('defaults validate', () => {
      expect(def!.schema.safeParse(def!.defaults).success).toBe(true);
    });

    for (const variant of Object.keys(def!.variants)) {
      it(`${variant} renders with demo content and with defaults`, () => {
        for (const content of [demoConfig.sections.find((s) => s.kind === def!.kind)?.content, def!.defaults]) {
          const config = {
            ...demoConfig,
            sections: [{ id: 'x', kind: def!.kind, variant, enabled: true, content: content ?? def!.defaults }]
          };
          const html = renderToStaticMarkup(createElement(Page, { config, registry }));
          expect(html).toContain('id="x-title"');
        }
      });
    }
  });
}

describe('the Present mark', () => {
  const render = (kind: 'experience' | 'education', content: Record<string, unknown>) =>
    renderToStaticMarkup(
      createElement(Page, {
        config: { ...demoConfig, sections: [{ id: 'x', kind, variant: 'classic', enabled: true, content }] },
        registry
      })
    );
  const position = { title: 'Developer', start: '2024', highlights: [], skills: [] };
  const job = { id: 'acme', company: 'Acme Labs', current: true, side: false, positions: [position] };
  const school = { school: 'Example University', start: '2024', open: false, skills: [] };
  it.each<['experience' | 'education', Record<string, unknown>]>([
    ['experience', { items: [job] }],
    ['education', { items: [school], certifications: [] }]
  ])('%s: an open period reads as Present to a screen reader', (kind, content) => {
    const html = render(kind, content);
    expect(html).toMatch(/<svg(?=[^>]*role="img")(?=[^>]*aria-label="Present")[^>]*>/);
  });
});

describe('token contract', () => {
  // Raw colours and px font sizes are not allowed in section styles, markup or helpers (docs/tokens.md).
  const files = filesIn(here)
    .map((f) => f.slice(here.length + 1).replace(/\\/g, '/'))
    .filter((f) => /\.(css|tsx?)$/.test(f) && !/\.test\.tsx?$/.test(f) && f !== 'token-exempt.ts');
  const exempt = new Map(tokenExempt.map((e) => [e.file, e.reason]));
  const raw = /#[0-9a-f]{3,8}\b(?![\w-])|\b(rgba?|hsla?|oklch|oklab|lab|lch|hwb)\(/i;
  it('gives every exempt file a reason, and each still holds a raw colour', () => {
    for (const [file, reason] of exempt) {
      expect(reason.trim(), file).not.toBe('');
      expect(files, file).toContain(file);
      expect(readFileSync(join(here, file), 'utf8'), file).toMatch(raw);
    }
  });
  it.each(files)('%s uses tokens only', (file) => {
    const src = readFileSync(join(here, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    if (!exempt.has(file)) expect(src).not.toMatch(raw);
    expect(src).not.toMatch(/font-size:\s*[\d.]+px/i);
    expect(src).not.toMatch(TAILWIND_PX);
    expect(src).not.toMatch(TAILWIND_PALETTE);
  });
});
