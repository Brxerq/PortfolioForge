import { describe, expect, it, vi } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { edit, start, undo, updateSection, type History } from '../history';
import { fake, type FakeRule } from './providers/fake';
import { accept, propose, proposeSection, rebase, sectionValue } from './propose';
import { scopes } from './scopes';
import { NEW_SECTION, type Ask } from './types';

// A section of another kind from one section's Edit with AI, and a new section's content from the page scope.
// Every request goes to the fake provider: no network, no key.

const ask: Ask = (request, signal) =>
  fake.ask(request, { key: '', model: 'fake-1', baseUrl: '' }, signal ?? new AbortController().signal);
const says = (instruction: string, rule: FakeRule) => `${instruction}\nFAKE ${JSON.stringify(rule)}`;
const ids = (c: PortfolioConfig) => c.sections.map((s) => s.id);

const activity = demoConfig.sections.find((s) => s.kind === 'activity')!;
const target = { sectionId: activity.id, full: true };
/** Step 1 keeps this section as it is and asks for another kind. */
const asks = (kind: string, where: 'replace' | 'after') => ({
  ...(scopes.section.read(demoConfig, target) as object),
  newSection: { kind, where }
});
const sponsors = {
  home: { label: 'Home', lat: 0, lon: 0 },
  places: [{ name: 'Example Sponsor', lat: 51.5, lon: 0, description: '' }],
  sectionTitle: 'Sponsors'
};

const run = async (rule: FakeRule, config = demoConfig) => {
  const sent = vi.fn<Ask>(ask);
  const r = await propose({
    config,
    scope: 'section',
    target,
    instruction: says('Make this a sponsors section', rule),
    ask: sent
  });
  return { r, requests: sent.mock.calls.map((c) => c[0]) };
};

const store = (config: PortfolioConfig) => {
  let history: History = start(config);
  const change = (key: string, update: (c: PortfolioConfig) => PortfolioConfig) => {
    history = edit(history, key, update(history.config), Date.now());
  };
  return { change, get: () => history, undo: () => (history = undo(history)) };
};

describe('a section of another kind from one section', () => {
  it('replaces the section in its place, under a new id, with content checked by the new kind', async () => {
    const { r, requests } = await run({ reply: asks('clients', 'replace'), section: sponsors });
    if (!r.ok) throw new Error(r.message);
    // Step 1 lists every kind with what it is for; step 2 is the new kind's own request.
    expect(requests).toHaveLength(2);
    expect(requests[0]!.system).toMatch(/- clients \(Clients\): /);
    expect(requests[0]!.system).toMatch(/cannot make a new kind/);
    expect(requests[1]!.system.startsWith(NEW_SECTION)).toBe(true);
    expect(requests[1]!.user).toContain('places[].name');
    expect(r.proposal.scope).toBeUndefined();
    const { id, from, where, kind } = r.proposal.newSection!;
    expect({ from, where, kind }).toEqual({ from: activity.id, where: 'replace', kind: 'clients' });
    // The demo has a clients section already, so the new id is made unique.
    expect(id).toBe('clients-2');
    const at = ids(demoConfig).indexOf(activity.id);
    expect(ids(r.proposal.proposed)).toEqual(ids(demoConfig).with(at, id));
    expect(r.proposal.proposed.sections[at]).toMatchObject({
      id,
      kind: 'clients',
      variant: 'classic',
      title: 'Sponsors',
      enabled: true,
      content: { places: [{ name: 'Example Sponsor' }] }
    });
    // Accept is one Undo step, and Undo brings the old section back.
    const s = store(demoConfig);
    expect(accept(r.proposal, s.change)).toEqual({ ok: true });
    expect(s.get().past).toHaveLength(1);
    expect(ids(s.get().config)).toEqual(ids(r.proposal.proposed));
    s.undo();
    expect(s.get().config).toBe(demoConfig);
  });

  it('adds a new section below this one, which stays', async () => {
    const { r } = await run({ reply: asks('custom', 'after'), section: { sectionTitle: 'Notes', ...customValue } });
    if (!r.ok) throw new Error(r.message);
    const at = ids(demoConfig).indexOf(activity.id);
    expect(ids(r.proposal.proposed)).toEqual(ids(demoConfig).toSpliced(at + 1, 0, 'custom'));
  });

  it('refuses content of another kind, after sending it back once', async () => {
    const { r, requests } = await run({ reply: asks('clients', 'replace'), section: activity.content });
    expect(r).toMatchObject({ ok: false, message: expect.stringMatching(/does not fit/) });
    expect(requests).toHaveLength(3);
  });

  it('an unknown kind is refused in step 1', async () => {
    const { r, requests } = await run({ reply: asks('poem', 'replace') });
    expect(r).toMatchObject({ ok: false, message: expect.stringMatching(/newSection\.kind/) });
    expect(requests.every((q) => !q.system.startsWith(NEW_SECTION))).toBe(true);
  });

  it('the same kind in its own place is an edit, in one request', async () => {
    const { r, requests } = await run({ reply: asks('activity', 'replace') });
    expect(requests).toHaveLength(1);
    expect(r.ok && r.proposal.newSection).toBeUndefined();
  });

  it('the ask is never written into the section', () => {
    const next = scopes.section.write(demoConfig, target, asks('clients', 'replace'));
    expect(next.sections.find((s) => s.id === activity.id)!.content).toEqual(activity.content);
  });

  it('keeps an edit made elsewhere while it ran; an edit to the replaced section is a conflict', async () => {
    const { r } = await run({ reply: asks('clients', 'replace'), section: sponsors });
    if (!r.ok) throw new Error(r.message);
    const elsewhere = { ...demoConfig, profile: { ...demoConfig.profile, headline: 'Mine' } };
    const kept = rebase(r.proposal, elsewhere);
    expect(kept.ok && kept.config.profile.headline).toBe('Mine');
    expect(kept.ok && ids(kept.config)).toEqual(ids(r.proposal.proposed));
    const changed = updateSection(demoConfig, activity.id, { title: 'Mine' });
    expect(rebase(r.proposal, changed)).toMatchObject({ ok: false, message: expect.stringMatching(/changed here/) });
  });

  it('a follow-up sends the new section back to its own request', async () => {
    const { r } = await run({ reply: asks('clients', 'replace'), section: sponsors });
    if (!r.ok) throw new Error(r.message);
    const added = r.proposal.newSection!;
    const previous = sectionValue(r.proposal.proposed, added.id);
    const sent = vi.fn<Ask>(ask);
    const next = await proposeSection({
      config: demoConfig,
      ...added,
      instruction: 'Make this a sponsors section',
      followUp: { previous, feedback: says('Call it Backers', { section: { ...sponsors, sectionTitle: 'Backers' } }) },
      ask: sent
    });
    expect(sent).toHaveBeenCalledTimes(1);
    expect(sent.mock.calls[0]![0].user).toMatch(/Your last proposal:[\s\S]*"sectionTitle":"Sponsors"/);
    expect(next.ok && next.proposal.proposed.sections.find((s) => s.id === added.id)!.title).toBe('Backers');
  });
});

const customValue = { text: 'Write your own text here.', buttons: [] };

describe('a new section from the page scope', () => {
  const items = (scopes.page.read(demoConfig, {}) as { sections: unknown[] }).sections;
  const page = (rule: FakeRule) =>
    propose({ config: demoConfig, scope: 'page', instruction: says('Add a sponsors section', rule), ask });

  it('carries content checked by its kind, and Accept writes it', async () => {
    const r = await page({
      reply: { sections: [...items, { id: 'sponsors', kind: 'clients', enabled: true, title: 'Sponsors' }] },
      section: sponsors
    });
    if (!r.ok) throw new Error(r.message);
    const added = r.proposal.proposed.sections.at(-1)!;
    expect(added).toMatchObject({
      id: 'sponsors',
      title: 'Sponsors',
      content: { places: [{ name: 'Example Sponsor' }] }
    });
    const s = store(demoConfig);
    accept(r.proposal, s.change);
    expect(s.get().config.sections.at(-1)).toEqual(added);
    expect(s.get().past).toHaveLength(1);
  });

  it('a fill reply without sectionTitle keeps the title the page reply gave', async () => {
    // The FAKE line is JSON, so an undefined field is left out.
    const content = { ...sponsors, sectionTitle: undefined };
    const r = await page({
      reply: { sections: [...items, { id: 'sponsors', kind: 'clients', enabled: true, title: 'Sponsors' }] },
      section: content
    });
    expect(r.ok && r.proposal.proposed.sections.at(-1)!.title).toBe('Sponsors');
  });

  it('refuses content of another kind', async () => {
    const r = await page({
      reply: { sections: [...items, { id: 'sponsors', kind: 'clients', enabled: true }] },
      section: activity.content
    });
    expect(r).toMatchObject({ ok: false });
  });
});
