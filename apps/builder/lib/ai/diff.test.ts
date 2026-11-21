import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { changes, keep } from './diff';

const jobs = (...titles: [string, string][]) => ({
  items: titles.map(([id, company]) => ({ id, company, current: false, tags: ['a'] }))
});

describe('the diff', () => {
  it('groups by item, matched by id: a reorder and an edit stay apart', () => {
    const before = jobs(['acme', 'Acme Labs'], ['north', 'Northwind']);
    const after = { items: [{ ...before.items[1]!, company: 'Northwind Co' }, before.items[0]!] };
    expect(changes(before, after)).toEqual([
      { path: 'items', before: 'acme, north', after: 'north, acme', kind: 'order', group: '', at: ['items'] },
      {
        path: 'items.north.company',
        before: 'Northwind',
        after: 'Northwind Co',
        kind: 'value',
        group: 'Northwind Co',
        at: ['items', { id: 'north' }, 'company']
      }
    ]);
  });

  it('nested groups and lists matched by place', () => {
    const before = { sections: [{ id: 's', kind: 'stats', content: { items: [{ label: 'Years', number: 8 }] } }] };
    const after = { sections: [{ id: 's', kind: 'stats', content: { items: [{ label: 'Years', number: 9 }] } }] };
    expect(changes(before, after)).toMatchObject([
      { path: 'sections.s.content.items[0].number', group: 'stats › Years' }
    ]);
  });
});

describe('an added section', () => {
  it('shows its name and the start of its text, so its links and emails are seen', () => {
    const section = {
      id: 'reach',
      kind: 'custom',
      title: 'Reach me',
      content: { text: 'Write to me@example.org or see https://example.org.', buttons: [] }
    };
    const [added] = changes({ sections: [] }, { sections: [section] });
    expect(added).toMatchObject({
      kind: 'added',
      after: 'Reach me (custom): Write to me@example.org or see https://example.org.'
    });
    const long = { ...section, content: { text: 'x'.repeat(400), buttons: [] } };
    expect(changes({ sections: [] }, { sections: [long] })[0]!.after).toBe(`Reach me (custom): ${'x'.repeat(300)}…`);
  });
});

describe('untick', () => {
  const before = jobs(['acme', 'Acme Labs'], ['north', 'Northwind'], ['old', 'Old Co']);
  const after = {
    items: [
      { ...before.items[1]!, company: 'Northwind Co', tags: ['a', 'b'] },
      { ...before.items[0]!, current: true },
      { id: 'new', company: 'New Co', current: false, tags: [] }
    ]
  };
  const all = changes(before, after);
  const only = (path: string) => all.filter((c) => c.path === path);

  it('nothing unticked is the whole proposal; everything unticked is the value as it was', () => {
    expect(keep(before, after, [])).toEqual(after);
    expect(keep(before, after, all)).toEqual(before);
  });

  it('one field: only that field goes back', () => {
    const r = keep(before, after, only('items.north.company'));
    expect(r.items[0]).toEqual({ ...after.items[0], company: 'Northwind' });
    expect(r.items[1]).toEqual(after.items[1]);
  });

  it('an added item, a removed item and the order, each on its own', () => {
    expect(keep(before, after, only('items.new')).items.map((x) => x.id)).toEqual(['north', 'acme']);
    // Back after the item it followed (north).
    expect(keep(before, after, only('items.old')).items.map((x) => x.id)).toEqual(['north', 'old', 'acme', 'new']);
    expect(keep(before, after, only('items')).items.map((x) => x.id)).toEqual(['acme', 'north', 'new']);
  });

  it('items matched by place: tail additions go back from the end', () => {
    const a = { items: [{ n: 1 }] };
    const b = { items: [{ n: 1 }, { n: 2 }, { n: 3 }] };
    const list = changes(a, b);
    expect(keep(a, b, [list[0]!])).toEqual({ items: [{ n: 1 }, { n: 3 }] });
    expect(keep(a, b, list)).toEqual(a);
  });

  it('works on a whole config', () => {
    const edited = { ...demoConfig, profile: { ...demoConfig.profile, headline: 'New', location: undefined } };
    const list = changes(demoConfig, edited);
    expect(keep(demoConfig, edited, list)).toEqual(demoConfig);
  });
});

describe('untick two removed neighbours', () => {
  const before = jobs(['a', 'A'], ['b', 'B'], ['c', 'C'], ['d', 'D']);
  const after = { items: [before.items[0]!, before.items[3]!] };
  const all = changes(before, after);
  const of = (id: string) => all.filter((c) => c.path === `items.${id}`);

  it('one at a time, each goes back after the nearest item before it that is there', () => {
    expect(keep(before, after, of('c')).items.map((x) => x.id)).toEqual(['a', 'c', 'd']);
    expect(keep(before, after, of('b')).items.map((x) => x.id)).toEqual(['a', 'b', 'd']);
    expect(keep(before, after, [...of('b'), ...of('c')]).items.map((x) => x.id)).toEqual(['a', 'b', 'c', 'd']);
  });

  it('with no item before it there, first', () => {
    const tail = { items: [before.items[3]!] };
    const list = changes(before, tail).filter((c) => c.path === 'items.b');
    expect(keep(before, tail, list).items.map((x) => x.id)).toEqual(['b', 'd']);
  });
});
