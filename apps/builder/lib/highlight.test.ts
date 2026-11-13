import { describe, expect, it } from 'vitest';
import { STYLE_OPTIONS } from '@portfolioforge/schema';
import { PART_TARGETS, targetsFor } from './highlight';

describe('targetsFor', () => {
  it('names the parts a style change touches', () => {
    expect(targetsFor('style:button')).toBe('.pf-btn');
    expect(targetsFor('style:avatar')).toContain('.pf-avatar');
    expect(targetsFor('look:radius')).toContain('.pf-btn');
    expect(targetsFor('chrome:footer')).toBe('footer');
    expect(targetsFor('colors:button')).toBe('.pf-btn');
    expect(targetsFor('colors:title')).toBe(targetsFor('style:title'));
  });

  it('outlines nothing for a change to the whole page', () => {
    for (const key of [
      'style:entrance',
      'style:background',
      'style:canvas',
      'look:palette',
      'look:mode',
      'look:motion',
      'theme:terminal',
      'preset:calm',
      'colors:canvas',
      'style:unknown'
    ]) {
      expect(targetsFor(key), key).toBeNull();
    }
  });

  it('has an entry for every style part', () => {
    expect(Object.keys(PART_TARGETS).sort()).toEqual(Object.keys(STYLE_OPTIONS).sort());
  });
});
