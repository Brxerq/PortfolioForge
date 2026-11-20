import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { demoConfig } from '@portfolioforge/demo-data';
import { registry } from '@portfolioforge/sections';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { edit, start, undo, type History } from '../../history';
import { toJson, type Json } from '../../json-schema';
import { fake } from '../providers/fake';
import { accept, propose, rebase, type Proposal } from '../propose';
import type { Ask } from '../types';
import { scopes, type ScopeId, type Target } from '.';

// Every test asks the fake provider: no network, no key.
const ask: Ask = (request, signal) =>
  fake.ask(request, { key: '', model: 'fake-1', baseUrl: '' }, signal ?? new AbortController().signal);
const says = (instruction: string, reply: unknown) => `${instruction}\nFAKE ${JSON.stringify({ reply })}`;

const hero = demoConfig.sections.find((s) => s.kind === 'hero')!;
const skills = demoConfig.sections.find((s) => s.kind === 'skills')!;
const ids = (c: PortfolioConfig) => c.sections.map((s) => s.id);
const pageOf = (c: PortfolioConfig) => scopes.page.read(c, {}) as { sections: { id: string; kind: string }[] };

/** A store made of the same history functions the real one uses. */
const store = (config: PortfolioConfig) => {
  let history: History = start(config);
  const change = vi.fn((key: string, update: (c: PortfolioConfig) => PortfolioConfig) => {
    history = edit(history, key, update(history.config), Date.now());
  });
  return { change, get: () => history, undo: () => (history = undo(history)) };
};

const ask1 = async (scope: ScopeId, target: Target, reply: unknown) => {
  const sent = vi.fn<Ask>(ask);
  const r = await propose({ config: demoConfig, scope, target, instruction: says('Change it', reply), ask: sent });
  return { r, request: sent.mock.calls[0]?.[0] };
};

/** For each scope (and each wide form): a reply that fits, and one that does not with the path it is refused at. */
const CASES: { name: string; scope: ScopeId; target: Target; good: unknown; bad: unknown; where: RegExp }[] = [
  {
    name: 'section content',
    scope: 'section',
    target: { sectionId: skills.id },
    good: { items: [{ name: 'Forge welding', group: 'Craft' }] },
    bad: { items: [{ name: 'Forge welding' }] },
    where: /items\.0\.group/
  },
  {
    name: 'section layout and title',
    scope: 'section',
    target: { sectionId: hero.id, full: true },
    good: { ...(hero.content as object), sectionLayout: 'split', sectionTitle: 'Hello' },
    bad: { ...(hero.content as object), sectionLayout: 'zigzag' },
    where: /sectionLayout/
  },
  {
    name: 'profile',
    scope: 'profile',
    target: {},
    good: { ...demoConfig.profile, headline: 'Developer and teacher' },
    bad: { ...demoConfig.profile, name: '' },
    where: /name/
  },
  {
    name: 'site',
    scope: 'site',
    target: {},
    good: { ...demoConfig.site, title: 'Hassaan' },
    bad: { ...demoConfig.site, language: 'English' },
    where: /language/
  },
  {
    name: 'look',
    scope: 'look',
    target: { part: 'button' },
    good: { ...demoConfig.look, style: { ...demoConfig.look.style, button: 'outline' } },
    bad: { ...demoConfig.look, style: { button: 'wobbly' } },
    where: /style\.button/
  },
  {
    name: 'look with decor and chrome',
    scope: 'look',
    target: { full: true },
    good: { look: demoConfig.look, decor: demoConfig.decor, chrome: { ...demoConfig.chrome, footer: 'none' } },
    bad: { look: demoConfig.look, decor: demoConfig.decor, chrome: { ...demoConfig.chrome, nav: 'sideways' } },
    where: /chrome\.nav/
  },
  {
    name: 'page',
    scope: 'page',
    target: {},
    good: { sections: pageOf(demoConfig).sections.slice(1) },
    bad: { sections: [{ id: hero.id, kind: 'skills', enabled: true }] },
    where: /sections\.0\.kind/
  }
];

describe.each(CASES)('scope $name', ({ scope, target, good, bad, where }) => {
  it('sends the rules, the value and its JSON Schema', async () => {
    const { request } = await ask1(scope, target, good);
    expect(request!.system).toMatch(/Never invent facts/);
    expect(request!.user).toContain(JSON.stringify(scopes[scope].read(demoConfig, target)));
  });

  it('refuses a reply that does not fit, with path and reason, and writes nothing', async () => {
    const { r } = await ask1(scope, target, bad);
    expect(r).toMatchObject({ ok: false, message: expect.stringMatching(where) });
  });

  it('an accepted reply is one Undo step', async () => {
    const { r } = await ask1(scope, target, good);
    if (!r.ok) throw new Error(r.message);
    const s = store(demoConfig);
    expect(accept(r.proposal, s.change)).toEqual({ ok: true });
    expect(s.change).toHaveBeenCalledTimes(1);
    expect(s.get().past).toHaveLength(1);
    expect(s.get().config).not.toEqual(demoConfig);
    s.undo();
    expect(s.get().config).toBe(demoConfig);
  });

  it('reads a value that fits, writes it back unchanged, and has a schema the providers take', () => {
    const value = scopes[scope].read(demoConfig, target);
    expect(scopes[scope].schema(demoConfig, target)!.safeParse(value).success).toBe(true);
    expect(scopes[scope].write(demoConfig, target, value)).toEqual(demoConfig);
    const optionals = (j: Json): number =>
      (j.items ? optionals(j.items) : 0) +
      Object.entries(j.properties ?? {}).reduce((n, [k, p]) => n + (j.required?.includes(k) ? 0 : 1) + optionals(p), 0);
    expect(optionals(toJson(scopes[scope].schema(demoConfig, target)!))).toBeLessThanOrEqual(24);
  });
});

describe('the section scope with layout and title', () => {
  const target = { sectionId: hero.id, full: true };
  it('changes the layout and the title; an empty title goes back to the default', async () => {
    const { r } = await ask1('section', target, {
      ...(hero.content as object),
      sectionLayout: 'split',
      sectionTitle: 'Hi'
    });
    const s = r.ok && r.proposal.proposed.sections.find((x) => x.id === hero.id)!;
    expect(s).toMatchObject({ variant: 'split', title: 'Hi', content: hero.content });
    const titled = scopes.section.write(demoConfig, target, { ...(hero.content as object), sectionTitle: 'Hi' });
    const cleared = scopes.section.write(titled, target, { ...(hero.content as object), sectionTitle: '' });
    expect(cleared.sections.find((x) => x.id === hero.id)!.title).toBeUndefined();
  });

  it('a reply with the content alone keeps the layout and the title', () => {
    const titled = scopes.section.write(demoConfig, target, { ...(hero.content as object), sectionTitle: 'Hi' });
    const next = scopes.section.write(titled, target, hero.content);
    expect(next.sections.find((x) => x.id === hero.id)).toMatchObject({ variant: hero.variant, title: 'Hi' });
  });

  it('never sends the real GitHub year to the AI, and keeps it whatever the reply holds', () => {
    const github = { user: 'example', counts: [1, 2], levels: '12' };
    const id = demoConfig.sections.find((x) => x.kind === 'activity')!.id;
    const config = {
      ...demoConfig,
      sections: demoConfig.sections.map((x) =>
        x.id === id ? { ...x, content: { ...(x.content as object), github } } : x
      )
    };
    for (const full of [true, false]) {
      const t = { sectionId: id, full };
      expect(scopes.section.read(config, t)).not.toHaveProperty('github');
      const reply = { seed: 5, end: '2026-02-01', github: { user: 'other', counts: [9], levels: '4' } };
      const next = scopes.section.write(config, t, reply);
      expect(next.sections.find((x) => x.id === id)!.content).toMatchObject({ seed: 5, github });
    }
  });
});

describe('the page scope', () => {
  const run = async (sections: unknown[]) => {
    const { r } = await ask1('page', {}, { sections });
    if (!r.ok) throw new Error(r.message);
    return r.proposal;
  };
  const items = pageOf(demoConfig).sections;

  it('reorders: every section keeps its content', async () => {
    const p = await run([...items].reverse());
    expect(ids(p.proposed)).toEqual(ids(demoConfig).reverse());
    for (const s of p.proposed.sections) expect(s).toBe(demoConfig.sections.find((x) => x.id === s.id));
  });

  it('removes and hides', async () => {
    const p = await run(items.filter((i) => i.id !== skills.id).map((i) => ({ ...i, enabled: i.id !== hero.id })));
    expect(ids(p.proposed)).not.toContain(skills.id);
    expect(p.proposed.sections.find((s) => s.id === hero.id)!.enabled).toBe(false);
  });

  it('adds a new section with its first layout, filled in its own request; Accept writes the same one section', async () => {
    // The fill request gets the kind's sample content and here keeps it as it is.
    const sample = { ...(registry.stats!.defaults as object), sectionTitle: '' };
    const sections = [...items, { id: 'stats-2', kind: 'stats', enabled: true }];
    const r = await propose({
      config: demoConfig,
      scope: 'page',
      instruction: `Add stats\nFAKE ${JSON.stringify({ reply: { sections }, section: sample })}`,
      ask
    });
    if (!r.ok) throw new Error(r.message);
    const p: Proposal = r.proposal;
    const added = p.proposed.sections.at(-1)!;
    expect(added).toMatchObject({ id: 'stats-2', kind: 'stats', variant: 'classic', enabled: true });
    const s = store(demoConfig);
    accept(p, s.change);
    expect(s.get().config.sections.filter((x) => x.id === 'stats-2')).toEqual([added]);
    expect(s.get().past).toHaveLength(1);
  });

  it('refuses a duplicate id, an unknown kind and a bad id, with the path', async () => {
    const dup = await ask1('page', {}, { sections: [...items, { ...items[0]! }] });
    expect(dup.r).toMatchObject({ ok: false, message: expect.stringMatching(/sections\.\d+\.id: Duplicate/) });
    const kind = await ask1('page', {}, { sections: [{ id: 'x', kind: 'poem', enabled: true }] });
    expect(kind.r).toMatchObject({ ok: false, message: expect.stringMatching(/sections\.0\.kind/) });
    const id = await ask1('page', {}, { sections: [{ id: 'Not An Id', kind: 'stats', enabled: true }] });
    expect(id.r).toMatchObject({ ok: false, message: expect.stringMatching(/sections\.0\.id/) });
  });

  it('keeps a content edit made while the request ran', async () => {
    const p = await run([...items].reverse());
    const current = scopes.section.write(demoConfig, { sectionId: skills.id }, { items: [] });
    const r = rebase(p, current);
    expect(r.ok && r.config.sections.find((s) => s.id === skills.id)!.content).toEqual({ items: [] });
    expect(r.ok && ids(r.config)).toEqual(ids(demoConfig).reverse());
  });

  // What the person did to the section list while the request ran; the AI's change is applied on top, by id.
  const page = (c: PortfolioConfig, sections: PortfolioConfig['sections']) => ({ ...c, sections });
  const [first, second] = demoConfig.sections;

  it('the AI removes one while the person reorders: both stay', async () => {
    const p = await run(items.filter((i) => i.id !== skills.id));
    const r = rebase(p, page(demoConfig, [...demoConfig.sections].reverse()));
    expect(r.ok && ids(r.config)).toEqual(
      ids(demoConfig)
        .reverse()
        .filter((id) => id !== skills.id)
    );
  });

  it('the AI reorders while the person adds or hides one: both stay', async () => {
    const p = await run([...items].reverse());
    const extra = { ...skills, id: 'skills-2' };
    const added = rebase(p, page(demoConfig, [...demoConfig.sections, extra]));
    // The added one goes in after the section it followed: the last one, which the AI moved to the top.
    const [top, ...rest] = ids(demoConfig).reverse();
    expect(added.ok && ids(added.config)).toEqual([top, 'skills-2', ...rest]);
    const hidden = page(
      demoConfig,
      demoConfig.sections.map((s) => (s.id === first!.id ? { ...s, enabled: false } : s))
    );
    const r = rebase(p, hidden);
    expect(r.ok && ids(r.config)).toEqual(ids(demoConfig).reverse());
    expect(r.ok && r.config.sections.find((s) => s.id === first!.id)!.enabled).toBe(false);
  });

  it('the AI hides one the person removed: a conflict, and Accept leaves the store as it was', async () => {
    const p = await run(items.map((i) => (i.id === second!.id ? { ...i, enabled: false } : i)));
    const current = page(
      demoConfig,
      demoConfig.sections.filter((s) => s.id !== second!.id)
    );
    expect(rebase(p, current)).toMatchObject({ ok: false, message: expect.stringMatching(/changed here/) });
    const s = store(current);
    expect(accept(p, s.change)).toMatchObject({ ok: false });
    expect(s.get().config).toBe(current);
    expect(s.get().past).toHaveLength(0);
  });
});

describe('Accept of a reply that no longer fits', () => {
  it('both changed the section title: refused, the config and Undo stack stay', async () => {
    const target = { sectionId: hero.id, full: true };
    const { r } = await ask1('section', target, { ...(hero.content as object), sectionTitle: 'From the AI' });
    if (!r.ok) throw new Error(r.message);
    const current = scopes.section.write(demoConfig, target, { ...(hero.content as object), sectionTitle: 'Mine' });
    const s = store(current);
    expect(accept(r.proposal, s.change)).toMatchObject({ ok: false, message: expect.stringMatching(/changed here/) });
    expect(s.get().config).toBe(current);
    expect(s.get().past).toHaveLength(0);
  });
});

describe('the section scope with `full`, for every kind', () => {
  it.each(Object.keys(registry))('%s: an object with the layout and title beside the content', (kind) => {
    const config = page1(kind);
    const schema = scopes.section.schema(config, { sectionId: 'x', full: true });
    expect(schema).toBeInstanceOf(z.ZodObject);
    expect(Object.keys((schema as z.ZodObject).shape)).toEqual(
      expect.arrayContaining(['sectionLayout', 'sectionTitle'])
    );
  });
});

/** The demo with one section of `kind`, id `x`. */
const page1 = (kind: string): PortfolioConfig => {
  const def = registry[kind as keyof typeof registry]!;
  return {
    ...demoConfig,
    sections: [
      { id: 'x', kind: def.kind, variant: Object.keys(def.variants)[0]!, enabled: true, content: def.defaults }
    ]
  };
};

describe('the look scope and look.themeOptions', () => {
  it.each([false, true])('full %s: leaves them out of the ask and keeps them on a write', (full) => {
    const config = structuredClone(demoConfig);
    config.look.themeOptions = { terminal: { cursor: 'bar' } };
    const scope = scopes.look;
    expect(JSON.stringify(scope.read(config, { full }))).not.toContain('themeOptions');
    const next = scope.write(config, { full }, scope.read(config, { full }));
    expect(next.look.themeOptions).toEqual({ terminal: { cursor: 'bar' } });
  });
});
