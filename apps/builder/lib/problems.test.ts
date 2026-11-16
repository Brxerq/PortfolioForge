import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { problemsOf } from './problems';
import { check } from './check';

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

  it('an empty page has no problems', () => {
    expect(check({ ...demoConfig, sections: [] }).issues).toEqual([]);
  });
});
