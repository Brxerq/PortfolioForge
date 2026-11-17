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

  it('needs the page of every blog post in every language, and none for a draft', () => {
    const post = (slug: string, draft = false) => ({
      title: slug,
      slug,
      date: '2026-01-01',
      tags: [],
      body: ['Text.'],
      draft
    });
    const blog = { id: 'blog', kind: 'blog' as const, variant: 'classic', enabled: true };
    const withPosts = {
      ...config,
      sections: [{ ...blog, content: { items: [post('first'), post('unfinished', true)] } }]
    };
    const needed = seoFiles(withPosts);
    expect(needed).toEqual(expect.arrayContaining(['blog/first/index.html', 'ar/blog/first/index.html']));
    expect(needed.join()).not.toContain('unfinished');
    const files = Object.fromEntries(needed.map((name) => [name, page('/a.js')]));
    expect(buildProblem({ ...files, 'a.js': new Uint8Array() }, withPosts)).toBeNull();
    // A post page with a broken link stops the export like the main page does.
    expect(
      buildProblem({ ...files, 'a.js': new Uint8Array(), 'ar/blog/first/index.html': page('/gone.js') }, withPosts)
    ).toContain('/gone.js');
    delete files['blog/first/index.html'];
    expect(buildProblem({ ...files, 'a.js': new Uint8Array() }, withPosts)).toContain('blog/first/index.html');
  });
});
