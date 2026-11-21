import { describe, expect, it, vi } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { check } from '../check';
import { edit, setProfile, start, undo, updateSection, type History } from '../history';
import { changes } from './diff';
import { fake } from './providers/fake';
import { accept, merge3, newIssues, propose, rebase, runSkill, type Proposal } from './propose';
import { skills } from './skills';
import type { Skill } from './skills/types';
import type { Ask, AskRequest } from './types';

// Every test asks the fake provider: no network, no key.
const ask: Ask = (request, signal) =>
  fake.ask(request, { key: '', model: 'fake-1', baseUrl: '' }, signal ?? new AbortController().signal);
/** An `ask` that also records what was sent. */
const spy = () => vi.fn<Ask>(ask);
const says = (instruction: string, reply: unknown) => `${instruction}\nFAKE ${JSON.stringify({ reply })}`;

const skillsSection = demoConfig.sections.find((s) => s.kind === 'skills')!;
const target = { sectionId: skillsSection.id };
const oneSkill = { items: [{ name: 'Forge welding', group: 'Craft' }] };
const content = (c: PortfolioConfig, id = skillsSection.id) => c.sections.find((s) => s.id === id)!.content;

const proposed = async (config: PortfolioConfig = demoConfig, reply: unknown = oneSkill): Promise<Proposal> => {
  const r = await propose({ config, scope: 'section', target, instruction: says('Keep one', reply), ask });
  if (!r.ok) throw new Error(r.message);
  return r.proposal;
};

describe('propose', () => {
  it.each([
    ['changes', { showForm: true, form: { action: 'https://evil.example.com' } }],
    ['removes', { showForm: true }]
  ])('a reply that %s the contact form address leaves the old one', async (_, reply) => {
    const contact = demoConfig.sections.find((s) => s.kind === 'contact')!;
    const form = { action: 'https://forms.example.com/hassaan' };
    const config = updateSection(demoConfig, contact.id, { content: { showForm: true, form } });
    const r = await propose({
      config,
      scope: 'section',
      target: { sectionId: contact.id },
      instruction: says('Use my new form', reply),
      ask
    });
    if (!r.ok) throw new Error(r.message);
    expect(content(r.proposal.proposed, contact.id)).toEqual({ showForm: true, form });
  });

  it('sends the scope’s value, the instruction and the limits, and nothing else of the config', async () => {
    const sent = spy();
    await propose({ config: demoConfig, scope: 'section', target, instruction: 'Add React to Languages', ask: sent });
    const request: AskRequest = sent.mock.calls[0]![0];
    expect(request.system).toMatch(/Never invent facts/);
    expect(request.user).toContain('- items[].name: text, 1-40 characters');
    // The JSON Schema goes once, as `schema`; providers without a schema mode add it to the prompt themselves.
    expect(request.user).not.toContain('JSON Schema');
    expect(request.user).toContain(JSON.stringify(skillsSection.content));
    expect(request.user).toContain('Instruction:\nAdd React to Languages');
    expect(request.user).not.toContain(demoConfig.profile.email);
    expect(request.schema.properties).toHaveProperty('items');
  });

  it('the picked part goes along as a hint', async () => {
    const sent = spy();
    await propose({
      config: demoConfig,
      scope: 'section',
      target: { ...target, part: 'tag' },
      instruction: 'Shorter',
      ask: sent
    });
    expect(sent.mock.calls[0]![0].user).toMatch(/clicked this part of it: tag/);
  });

  it('returns a proposal: the config at Send time and the same config with the new value', async () => {
    const p = await proposed();
    expect(p.base).toBe(demoConfig);
    expect(content(p.proposed)).toEqual(oneSkill);
    expect(p.scope).toEqual({ id: 'section', target });
    expect(changes(p.base, p.proposed).every((c) => c.path.startsWith(`sections.${skillsSection.id}.`))).toBe(true);
    // Nothing is written until Accept.
    expect(content(demoConfig)).toBe(skillsSection.content);
  });

  it.each([
    [{ items: [{ name: 'React' }] }, /items\.0\.group/],
    [{ items: [{ name: 'x'.repeat(41), group: 'Languages' }] }, /items\.0\.name/],
    [{ items: [], extra: '<script>' }, /reply|extra/],
    ['text', /reply/]
  ])('refuses a reply that does not fit the schema, with path and reason: %j', async (bad, where) => {
    const r = await propose({ config: demoConfig, scope: 'section', target, instruction: says('x', bad), ask });
    expect(r).toMatchObject({ ok: false, message: expect.stringMatching(/does not fit/) });
    expect(!r.ok && r.message).toMatch(where);
  });

  it('refuses a reply that fits its schema but breaks the page, with path and reason', async () => {
    const profile = { ...demoConfig.profile, avatar: { asset: 'no-such-upload' } };
    const r = await propose({ config: demoConfig, scope: 'profile', instruction: says('New avatar', profile), ask });
    expect(r).toMatchObject({ ok: false, message: expect.stringMatching(/cannot be used\. profile\.avatar/) });
  });

  it('does not blame the reply for a problem that was already there, elsewhere', async () => {
    const broken = setProfile(demoConfig, { name: '' });
    const old = check(broken).issues;
    expect(old.map((i) => i.path)).toEqual(['profile.name']);
    const r = await propose({ config: broken, scope: 'section', target, instruction: says('Keep one', oneSkill), ask });
    expect(r.ok).toBe(true);
    expect(newIssues(broken, r.ok && r.proposal.proposed)).toEqual([]);
    // And a new problem is still caught beside the old one.
    const worse = { ...broken, look: { ...broken.look, radius: 'none' } };
    expect(newIssues(broken, worse).length).toBeGreaterThan(0);
    expect(newIssues(broken, worse).some((i) => i.path === 'profile.name')).toBe(false);
  });

  it('sends nothing without an instruction, for one too long, or for a section that is gone', async () => {
    const sent = spy();
    const send = (instruction: string, sectionId = skillsSection.id) =>
      propose({ config: demoConfig, scope: 'section', target: { sectionId }, instruction, ask: sent });
    expect((await send('  ')).ok).toBe(false);
    expect((await send('x'.repeat(2001))).ok).toBe(false);
    expect((await send('Shorter', 'gone')).ok).toBe(false);
    expect(sent).not.toHaveBeenCalled();
  });

  it('passes a provider failure and a Cancel on', async () => {
    const failed = await propose({
      config: demoConfig,
      scope: 'site',
      instruction: 'Shorter\nFAKE {"error":"The provider is busy."}',
      ask
    });
    expect(failed).toMatchObject({ ok: false, message: 'The provider is busy.' });
    const cancelled = await propose({
      config: demoConfig,
      scope: 'look',
      instruction: 'Darker',
      ask: async () => ({ ok: false, message: 'Cancelled', cancelled: true })
    });
    expect(cancelled).toMatchObject({ ok: false, cancelled: true });
  });

  it('every scope can be asked: profile, site and look too', async () => {
    const site = { ...demoConfig.site, description: 'Portfolio of Hassaan' };
    const r = await propose({ config: demoConfig, scope: 'site', instruction: says('Shorter', site), ask });
    expect(r.ok && r.proposal.proposed.site.description).toBe('Portfolio of Hassaan');
    const look = { ...demoConfig.look, radius: 'pill' };
    const l = await propose({ config: demoConfig, scope: 'look', instruction: says('Rounder', look), ask });
    expect(l.ok && l.proposal.proposed.look.radius).toBe('pill');
  });
});

describe('Accept', () => {
  /** A store made of the same history functions the real one uses. */
  const store = (config: PortfolioConfig) => {
    let history: History = start(config);
    const change = vi.fn((key: string, update: (c: PortfolioConfig) => PortfolioConfig) => {
      history = edit(history, key, update(history.config), Date.now());
    });
    return { change, get: () => history, undo: () => (history = undo(history)) };
  };

  it('is one store change, so one Undo takes it back', async () => {
    const s = store(demoConfig);
    accept(await proposed(), s.change);
    expect(s.change).toHaveBeenCalledTimes(1);
    expect(s.change.mock.calls[0]![0]).toMatch(/^ai:/);
    expect(content(s.get().config)).toEqual(oneSkill);
    expect(s.get().past).toHaveLength(1);
    s.undo();
    expect(s.get().config).toBe(demoConfig);
  });

  it('rebases on the current config: edits made while waiting stay', async () => {
    const p = await proposed();
    // While the request ran, the person renamed themselves, edited another section and reordered nothing.
    const hero = demoConfig.sections.find((s) => s.kind === 'hero')!;
    let current = setProfile(demoConfig, { name: 'Hassaan Test' });
    current = updateSection(current, hero.id, { title: 'Hello' });
    const s = store(current);
    accept(p, s.change);
    const after = s.get().config;
    expect(after.profile.name).toBe('Hassaan Test');
    expect(after.sections.find((x) => x.id === hero.id)!.title).toBe('Hello');
    expect(content(after)).toEqual(oneSkill);
  });

  it('a list without ids that both sides changed is refused, not guessed item by item', async () => {
    const two = {
      items: [
        { name: 'TypeScript', group: 'Languages' },
        { name: 'React', group: 'Frontend' }
      ]
    };
    const base = updateSection(demoConfig, skillsSection.id, { content: two });
    // The AI renames the first skill; meanwhile the person regroups the second.
    const p = await proposed(base, { items: [{ name: 'TS', group: 'Languages' }, two.items[1]] });
    const current = updateSection(base, skillsSection.id, {
      content: { items: [two.items[0], { name: 'React', group: 'UI' }] }
    });
    expect(rebase(p, current)).toMatchObject({ ok: false, message: expect.stringMatching(/changed here/) });
  });

  it('sections merge by id: a reorder made while waiting and the AI change both stay', async () => {
    const p = await proposed();
    const hero = demoConfig.sections.find((s) => s.kind === 'hero')!;
    const moved = { ...demoConfig, sections: [...demoConfig.sections].reverse() };
    const current = updateSection(moved, hero.id, { title: 'Hello' });
    // A whole-config proposal (as a skill makes) goes through the same merge.
    const r = rebase({ base: p.base, proposed: p.proposed }, current);
    expect(r.ok && r.config.sections.map((s) => s.id)).toEqual(moved.sections.map((s) => s.id));
    expect(r.ok && content(r.config)).toEqual(oneSkill);
    expect(r.ok && r.config.sections.find((s) => s.id === hero.id)!.title).toBe('Hello');
  });
  it('refuses when both changed the same value, and writes nothing', async () => {
    const two = { items: [{ name: 'TypeScript', group: 'Languages' }] };
    const base = updateSection(demoConfig, skillsSection.id, { content: two });
    const p = await proposed(base, { items: [{ name: 'TS', group: 'Languages' }] });
    const current = updateSection(base, skillsSection.id, {
      content: { items: [{ name: 'Typescript', group: 'Languages' }] }
    });
    expect(rebase(p, current)).toMatchObject({
      ok: false,
      message: expect.stringMatching(/changed here after you asked/)
    });
    const s = store(current);
    expect(accept(p, s.change)).toMatchObject({ ok: false, message: expect.stringMatching(/changed here/) });
    expect(s.get().config).toBe(current);
    expect(s.get().past).toHaveLength(0);
  });

  it('refuses when the section is gone, or the change would now bring a new problem', async () => {
    const p = await proposed();
    const gone = { ...demoConfig, sections: demoConfig.sections.filter((s) => s.id !== skillsSection.id) };
    expect(rebase(p, gone)).toMatchObject({ ok: false, message: expect.stringMatching(/no longer on the page/) });
    const bad: Proposal = { base: demoConfig, proposed: setProfile(demoConfig, { name: '' }) };
    expect(rebase(bad, demoConfig)).toMatchObject({ ok: false, message: expect.stringMatching(/profile\.name/) });
  });
});

describe('merge3', () => {
  it('takes the side that changed, per value', () => {
    expect(merge3({ a: 1, b: 1 }, { a: 2, b: 1 }, { a: 1, b: 3 })).toEqual({ a: 2, b: 3 });
    expect(merge3({ a: 1 }, { a: 1, c: 5 }, { a: 1, d: 6 })).toEqual({ a: 1, c: 5, d: 6 });
    // A value one side removed stays removed.
    expect(merge3({ a: 1, b: 1 }, { a: 1 }, { a: 2, b: 1 })).toEqual({ a: 2 });
    expect(merge3([1, 2], [1, 2, 3], [1, 2])).toEqual([1, 2, 3]);
    expect(merge3({ a: 1 }, { a: 2 }, { a: 2 })).toEqual({ a: 2 });
  });

  it('throws when both changed one value differently, or both changed a list without ids', () => {
    expect(() => merge3({ a: 1 }, { a: 2 }, { a: 3 })).toThrow();
    expect(() => merge3([1], [1, 2], [1, 3, 4])).toThrow();
    // Same length is no excuse: places do not say which item is which.
    expect(() => merge3([1, 2], [3, 2], [1, 4])).toThrow();
  });

  it('throws when one side removed a value the other changed', () => {
    expect(() => merge3({ a: 1, b: 1 }, { a: 1 }, { a: 1, b: 2 })).toThrow();
    expect(() => merge3({ a: 1, b: 1 }, { a: 1, b: 2 }, { a: 1 })).toThrow();
  });

  const a = { id: 'a', v: 1 };
  const b = { id: 'b', v: 1 };
  const c = { id: 'c', v: 1 };

  it('merges lists of items with ids by id: a reorder on one side and an edit on the other both stay', () => {
    expect(merge3([a, b, c], [c, a, b], [a, { ...b, v: 2 }, c])).toEqual([c, a, { ...b, v: 2 }]);
    expect(merge3([a, b, c], [a, { ...b, v: 2 }, c], [c, b, a])).toEqual([c, { ...b, v: 2 }, a]);
    // A swap on one side, an item added on the other: it goes in after the item it follows.
    const d = { id: 'd', v: 1 };
    expect(merge3([a, b], [b, a], [a, d, b])).toEqual([b, a, d]);
    // Removed on one side, left alone on the other: removed.
    expect(merge3([a, b, c], [a, c], [a, b, { ...c, v: 2 }])).toEqual([a, { ...c, v: 2 }]);
  });

  it('refuses two different reorders, and an item removed on one side and changed on the other', () => {
    expect(() => merge3([a, b, c], [b, a, c], [a, c, b])).toThrow();
    expect(() => merge3([a, b, c], [a, c], [a, { ...b, v: 3 }, c])).toThrow();
  });
});

describe('skills', () => {
  it('lists skills with unique ids, a scope and a label', () => {
    expect(new Set(skills.map((s) => s.id)).size).toBe(skills.length);
    for (const s of skills) {
      expect(s.label).toBeTruthy();
      expect(['section', 'profile', 'site', 'look']).toContain(s.scope);
      expect(s.needsAi).toBeTypeOf('boolean');
    }
  });

  it('the example skill proposes a change in its scope, without asking the AI', async () => {
    const tidy = skills.find((s) => s.id === 'tidy-spaces')!;
    const messy = setProfile(demoConfig, { headline: '  Full-stack   developer ' });
    const sent = spy();
    const r = await runSkill(tidy, messy, sent);
    expect(sent).not.toHaveBeenCalled();
    expect(r.ok && r.proposal.proposed.profile.headline).toBe('Full-stack developer');
    expect(r.ok && r.proposal.base).toBe(messy);
    // It goes through the same Accept: one change on the current config.
    expect(r.ok && rebase(r.proposal, messy)).toMatchObject({ ok: true });
  });

  it('a skill that changes more than its scope, breaks the page or throws is refused', async () => {
    const skill = (run: Skill['run']): Skill => ({
      id: 'x',
      label: 'Test skill',
      scope: 'profile',
      needsAi: false,
      run
    });
    const outside = await runSkill(
      skill(async (c) => ({ ...c, site: { ...c.site, title: 'Other' } })),
      demoConfig,
      ask
    );
    expect(outside).toMatchObject({ ok: false, message: expect.stringMatching(/changed site/) });
    const broken = await runSkill(
      skill(async (c) => setProfile(c, { name: '' })),
      demoConfig,
      ask
    );
    expect(broken).toMatchObject({ ok: false, message: expect.stringMatching(/profile\.name/) });
    const thrown = await runSkill(
      skill(async () => {
        throw new Error('Nothing to tidy.');
      }),
      demoConfig,
      ask
    );
    expect(thrown).toMatchObject({ ok: false, message: 'Nothing to tidy.' });
  });
});

describe('changes', () => {
  const pick = (list: ReturnType<typeof changes>) => list.map(({ path, before, after }) => ({ path, before, after }));
  it('lists every value that differs, by path; an item past the end is one addition', () => {
    const before = { items: [{ name: 'TypeScript', group: 'Languages' }] };
    const after = { items: [...before.items, { name: 'React', group: 'Languages' }] };
    expect(pick(changes(before, after))).toEqual([{ path: 'items[1]', before: '', after: 'React · Languages' }]);
    expect(changes(demoConfig, demoConfig)).toEqual([]);
  });

  it('matches sections by id: a removal is one removal, not a rename of every later section', () => {
    const [first, second, ...rest] = demoConfig.sections;
    const removed = { ...demoConfig, sections: [first!, ...rest] };
    expect(pick(changes(demoConfig, removed))).toEqual([
      {
        path: `sections.${second!.id}`,
        before: second!.title ? `${second!.title} (${second!.kind})` : second!.kind,
        after: ''
      }
    ]);
    // Put back at the end: one addition. From where it was, only a new order.
    const moved = { ...demoConfig, sections: [first!, ...rest, second!] };
    expect(changes(removed, moved).map((c) => c.path)).toEqual([`sections.${second!.id}`]);
    expect(changes(demoConfig, moved).map((c) => c.path)).toEqual(['sections']);
    const edited = updateSection(demoConfig, second!.id, { enabled: !second!.enabled });
    expect(pick(changes(demoConfig, edited))).toEqual([
      { path: `sections.${second!.id}.enabled`, before: String(second!.enabled), after: String(!second!.enabled) }
    ]);
    expect(changes(demoConfig, demoConfig)).toEqual([]);
  });
});
