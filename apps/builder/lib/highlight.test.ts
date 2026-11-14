import { describe, expect, it } from 'vitest';
import { STYLE_OPTIONS } from '@portfolioforge/schema';
import { PART_TARGETS, partAt, targetsFor } from './highlight';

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

describe('partAt', () => {
  // A stand-in for the DOM: each matched selector gives a node; `inner` sits inside `outer`.
  const fake = (hits: Record<string, string>) => {
    const nodes: Record<string, { name: string; contains: (o: unknown) => boolean }> = {};
    const node = (name: string) =>
      (nodes[name] ??= { name, contains: (o) => o === nodes[name] || (name === 'outer' && o === nodes.inner) });
    return {
      closest: (sel: string) => (hits[sel] ? node(hits[sel]) : null)
    } as unknown as Element;
  };

  it('picks the innermost part: a button inside a card is the button', () => {
    expect(partAt(fake({ [PART_TARGETS.card!]: 'outer', [PART_TARGETS.button!]: 'inner' }))).toBe('button');
    expect(partAt(fake({ [PART_TARGETS.button!]: 'inner', [PART_TARGETS.card!]: 'outer' }))).toBe('button');
  });

  it('finds nothing outside a part', () => {
    expect(partAt(fake({}))).toBeUndefined();
  });

  it('picks only parts the theme draws (Theme.parts)', () => {
    const both = fake({ [PART_TARGETS.card!]: 'outer', [PART_TARGETS.button!]: 'inner' });
    expect(partAt(both, ['card'])).toBe('card');
    expect(partAt(both, ['tag'])).toBeUndefined();
  });
});
