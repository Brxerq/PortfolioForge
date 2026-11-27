import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { SECTION_KINDS } from '@portfolioforge/schema';
import { kindLabel, problemsOf } from './problems';
import { check } from './check';
import { LANGUAGES } from './i18n';
import { en } from './i18n/en';

describe('problemsOf', () => {
  it('names each problem by its step, item and field label, and says which ones a step opens', () => {
    const at = demoConfig.sections.findIndex((s) => s.kind === 'experience');
    const issues = [
      { path: 'profile.name', message: 'Required' },
      { path: `sections[${at}].content.items[1].company`, message: 'Required' },
      { path: `sections[${at}].content.items[1].company`, message: 'Too short' },
      { path: 'look.radius', message: 'Invalid option' },
      { path: 'assets.abc', message: 'Missing file' }
    ];
    expect(problemsOf(demoConfig, issues)).toEqual([
      { path: 'profile.name', where: 'Profile · Name', message: 'Required', opens: true },
      {
        path: `sections[${at}].content.items[1].company`,
        where: 'Experience · item 2 · Company',
        message: 'Required',
        opens: true
      },
      { path: 'look.radius', where: 'Design · Radius', message: 'Invalid option', opens: true },
      { path: 'assets.abc', where: 'assets.abc', message: 'Missing file', opens: false }
    ]);
  });

  it('names the item by its first list index, also for a field in a nested list', () => {
    const at = demoConfig.sections.findIndex((s) => s.kind === 'projects');
    const path = `sections[${at}].content.items[1].links[0].href`;
    const [p] = problemsOf(demoConfig, [{ path, message: 'Invalid' }]);
    expect(p!.where).toMatch(/^[^·]+ · item 2 · Link$/);
  });

  it('says a pattern check in plain words: the field hint, or the check as it is when there is none', () => {
    const site = { ...demoConfig.site, cv: { path: '' }, language: 'x y' };
    const said = problemsOf(demoConfig, check({ ...demoConfig, site }).issues);
    expect(said.find((p) => p.path === 'site.cv.path')?.message).toBe(en.hints.pdf);
    expect(said.find((p) => p.path === 'site.language')?.message).toBe(en.hints.language);
    const prompt = check({
      ...demoConfig,
      look: { ...demoConfig.look, themeOptions: { terminal: { prompt: 'No Way' } } }
    }).issues;
    expect(problemsOf(demoConfig, prompt)[0]).toMatchObject({
      path: expect.stringMatching(/prompt$/),
      message: en.hints.prompt
    });
    const odd = [{ path: 'profile.name', message: 'Invalid string: must match pattern /^x$/' }];
    expect(problemsOf(demoConfig, odd)[0]!.message).toBe(odd[0]!.message);
  });

  it('names a picture by the field that uses it and opens that field (BLD-6)', () => {
    const at = demoConfig.sections.findIndex((s) => s.kind === 'projects');
    const id = '0756ef10d991a71c';
    const config = structuredClone(demoConfig);
    (config.sections[at]!.content as { items: { cover?: unknown }[] }).items[1]!.cover = { asset: id };
    const [p] = problemsOf(config, [{ path: `assets.${id}.alt`, message: 'Add alt text' }]);
    expect(p).toEqual({
      path: `sections[${at}].content.items[1].cover`,
      where: expect.stringMatching(/^[^·]+ · item 2 · Cover$/),
      message: 'Add alt text',
      opens: true
    });
    // A picture nothing uses stays as it is.
    expect(problemsOf(demoConfig, [{ path: `assets.${id}.alt`, message: 'x' }])[0]!.opens).toBe(false);
  });

  it('a palette the theme does not have opens Design', () => {
    const issues = check({ ...demoConfig, look: { ...demoConfig.look, theme: 'classic', palette: 'phosphor' } }).issues;
    expect(problemsOf(demoConfig, issues)[0]).toMatchObject({ where: expect.stringMatching(/^Design/), opens: true });
  });

  it('an empty page has no problems', () => {
    expect(check({ ...demoConfig, sections: [] }).issues).toEqual([]);
  });
});

describe('kindLabel', () => {
  it('names every section kind in every builder language, and keeps the registry name in English', () => {
    expect(kindLabel('custom', 'en')).toBe('Custom section');
    expect(kindLabel('experience', 'ar')).toBe('الخبرة');
    expect(kindLabel('blog', 'zh-Hant')).not.toBe('Blog');
    expect(kindLabel('no-such-kind', 'ar')).toBe('no-such-kind');
    for (const { id } of LANGUAGES) for (const kind of SECTION_KINDS) expect(kindLabel(kind, id)).toMatch(/\S/);
  });
});
