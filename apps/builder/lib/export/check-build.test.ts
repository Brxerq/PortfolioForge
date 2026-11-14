import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { buildProblem, seoFiles } from './check-build';

const page = (src: string) => new TextEncoder().encode(`<html><script src="${src}"></script></html>`);
const config = { ...demoConfig, translations: [{ language: 'ar', texts: {} }] };

describe('the build check', () => {
  it('needs the page of every language', () => {
    expect(seoFiles(config)).toContain('ar/index.html');
    const files = { 'index.html': page('/a.js'), 'a.js': new Uint8Array(), 'robots.txt': new Uint8Array() };
    expect(buildProblem({ ...files, 'site.webmanifest': new Uint8Array() }, config)).toMatch(/ar\/index\.html/);
  });

  it('checks the links of every language page', () => {
    const files = {
      'index.html': page('/a.js'),
      'ar/index.html': page('/missing.js'),
      'a.js': new Uint8Array(),
      'robots.txt': new Uint8Array(),
      'site.webmanifest': new Uint8Array()
    };
    expect(buildProblem(files, config)).toMatch(/\/missing\.js/);
    expect(buildProblem({ ...files, 'ar/index.html': page('/a.js') }, config)).toBeNull();
  });
});
