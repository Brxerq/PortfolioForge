import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { Page } from '@portfolioforge/engine';
import { THEME_IDS } from '@portfolioforge/schema';
import { themes } from '@portfolioforge/themes';
import { registry } from './index';

const html = (theme: (typeof THEME_IDS)[number], cv: boolean, basePath = '', language?: string) => {
  const config = structuredClone(demoConfig);
  config.look = { ...config.look, ...themes[theme]!.defaults, theme, palette: themes[theme]!.palettes[0]!.id };
  config.sections = config.sections.filter((s) => s.kind === 'hero' || s.kind === 'contact');
  if (cv) config.site.cv = { path: 'uploads/my-cv.pdf' };
  if (language) config.site.language = language;
  return renderToStaticMarkup(createElement(Page, { config, registry, basePath }));
};

describe('CV button', () => {
  it.each(THEME_IDS)('%s: in the hero and the contact section when site.cv is set, nowhere else', (theme) => {
    const on = html(theme, true).match(/href="\/uploads\/my-cv\.pdf"/g) ?? [];
    expect(on).toHaveLength(2);
    expect(html(theme, true)).toContain('Download CV');
    expect(html(theme, false)).not.toContain('my-cv.pdf');
  });

  it('honours the base path and the page language', () => {
    expect(html('classic', true, '/repo')).toContain('href="/repo/uploads/my-cv.pdf"');
    expect(html('classic', true, '', 'de')).toContain('Lebenslauf herunterladen');
  });
});
