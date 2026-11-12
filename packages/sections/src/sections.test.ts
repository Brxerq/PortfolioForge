import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { Page } from '@portfolioforge/engine';
import { registry } from './index';

const here = import.meta.dirname;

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

describe('token contract', () => {
  // Raw colours and px font sizes are not allowed in section styles or markup (docs/tokens.md).
  const files = filesIn(here).filter((f) => /\.(css|tsx)$/.test(f));
  it.each(files.map((f) => [f.slice(here.length + 1), f]))('%s uses tokens only', (_, file) => {
    const src = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    expect(src).not.toMatch(/#[0-9a-f]{3,8}\b(?![\w-])/i);
    expect(src).not.toMatch(/\b(rgba?|hsla?|oklch|oklab|lab|lch|hwb)\(/i);
    expect(src).not.toMatch(/font-size:\s*[\d.]+px/i);
  });
});
