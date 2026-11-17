import { describe, expect, it, vi } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { MARKS } from '@portfolioforge/schema';
import { edit, start, undo, type History } from '../history';
import { fake, type FakeRule } from './providers/fake';
import { accept, propose } from './propose';
import { scopes, type Target } from './scopes';
import type { Ask } from './types';

// A colour wish on a section is that section's own colour, words are styled with marks, and a wish that cannot be
// met comes back with a note. Every request goes to the fake provider: no network, no key.

const ask: Ask = (request, signal) =>
  fake.ask(request, { key: '', model: 'fake-1', baseUrl: '' }, signal ?? new AbortController().signal);
const says = (instruction: string, rule: FakeRule) => `${instruction}\nFAKE ${JSON.stringify(rule)}`;
const section = (kind: string) => demoConfig.sections.find((s) => s.kind === kind)!;
const hero = section('hero');
const heroTarget: Target = { sectionId: hero.id, full: true };
const value = (target: Target) => scopes.section.read(demoConfig, target) as Record<string, unknown>;

const run = async (target: Target, instruction: string, reply: unknown) => {
  const sent = vi.fn<Ask>(ask);
  const r = await propose({
    config: demoConfig,
    scope: 'section',
    target,
    instruction: says(instruction, { reply }),
    ask: sent
  });
  if (!r.ok) throw new Error(r.message);
  return { proposal: r.proposal, requests: sent.mock.calls.map((c) => c[0]) };
};
const accepted = (proposal: Parameters<typeof accept>[0]) => {
  let history: History = start(demoConfig);
  expect(accept(proposal, (key, update) => (history = edit(history, key, update(history.config), Date.now()))).ok).toBe(
    true
  );
  return history;
};

describe('a colour wish on a section', () => {
  it('"make the hero red" sets only the hero\'s own colour: one request, the look as it was, one Undo step', async () => {
    const { proposal, requests } = await run(heroTarget, 'make the hero red', {
      ...value(heroTarget),
      sectionAccent: '#dc2626'
    });
    expect(requests).toHaveLength(1);
    expect(requests[0]!.system).toMatch(/set sectionAccent to that colour/);
    expect(requests[0]!.user).toContain('- sectionAccent:');
    expect(proposal.scope?.id).toBe('section');
    const history = accepted(proposal);
    expect(history.past).toHaveLength(1);
    const after = history.config;
    expect(after.sections.find((s) => s.id === hero.id)!.style).toEqual({ ...hero.style, accent: '#dc2626' });
    expect(after.look).toEqual(demoConfig.look);
    expect(after.sections.filter((s) => s.id !== hero.id)).toEqual(demoConfig.sections.filter((s) => s.id !== hero.id));
    expect(undo(history).config).toEqual(demoConfig);
  });

  it('the value carries the colour the section has; empty takes it off and left out keeps it', () => {
    const tinted = scopes.section.write(demoConfig, heroTarget, { ...value(heroTarget), sectionAccent: '#dc2626' });
    expect(scopes.section.read(tinted, heroTarget)).toMatchObject({ sectionAccent: '#dc2626' });
    const kept = { ...(scopes.section.read(tinted, heroTarget) as object) } as Record<string, unknown>;
    delete kept.sectionAccent;
    expect(scopes.section.write(tinted, heroTarget, kept).sections.find((s) => s.id === hero.id)!.style?.accent).toBe(
      '#dc2626'
    );
    const cleared = scopes.section.write(tinted, heroTarget, { ...kept, sectionAccent: '' });
    expect(cleared.sections.find((s) => s.id === hero.id)!.style).toEqual(hero.style);
  });

  it('a colour that is not a hex is sent back once, then refused', async () => {
    const sent = vi.fn<Ask>(ask);
    const r = await propose({
      config: demoConfig,
      scope: 'section',
      target: heroTarget,
      instruction: says('make it red', { reply: { ...value(heroTarget), sectionAccent: 'red' } }),
      ask: sent
    });
    expect(r.ok).toBe(false);
    expect(sent).toHaveBeenCalledTimes(2);
  });

  it('one item has no colour of its own: its value has no sectionAccent', async () => {
    const experience = section('experience');
    const target = { sectionId: experience.id, item: 0 };
    expect(value(target)).not.toHaveProperty('sectionAccent');
    const { requests } = await run(target, 'x', value(target));
    expect(requests[0]!.user).not.toContain('sectionAccent');
    expect(requests[0]!.system).toMatch(/You cannot set a colour here/);
  });
});

describe('words styled like in a chat', () => {
  it('"make Acme Labs bold" on a job marks the company; the prompt lists the fields that take marks', async () => {
    const experience = section('experience');
    // One job: the whole section's reply is longer than an instruction, which carries the fake's reply here.
    const target: Target = { sectionId: experience.id, item: 0 };
    const now = value(target) as { company: string };
    expect(now.company).toBe('Acme Labs');
    const { proposal, requests } = await run(target, "make 'Acme Labs' bold", { ...now, company: '**Acme Labs**' });
    expect(requests[0]!.system).toMatch(/only in a field whose line says it allows marks/);
    expect(requests[0]!.user).toContain(`- company: text, 1-80 characters. ${MARKS}`);
    expect(requests[0]!.user).toContain(
      `- positions[].highlights: list of text, 1-300 characters; at most 8 items. ${MARKS}`
    );
    // A skill name takes no marks: its line does not offer them.
    expect(requests[0]!.user).toMatch(/- positions\[\]\.skills: .*items$/m);
    const after = accepted(proposal).config.sections.find((s) => s.id === experience.id)!;
    const items = (after.content as { items: { company: string }[] }).items;
    expect(items[0]!.company).toBe('**Acme Labs**');
    expect(items.slice(1)).toEqual((experience.content as typeof after.content & { items: unknown[] }).items.slice(1));
  });

  it('"make fast red" on the hero marks the word in the bio and gives the hero that colour', async () => {
    const now = value(heroTarget) as { profile: { bio: string[] } };
    expect(now.profile.bio[0]).toContain('**fast, friendly web apps**');
    const bio = now.profile.bio.with(0, now.profile.bio[0]!.replace('**fast,', '**==fast==,'));
    const { proposal } = await run(heroTarget, "make 'fast' red", {
      ...now,
      profile: { ...now.profile, bio },
      sectionAccent: '#dc2626',
      note: 'The hero takes this red for its other accent parts too.'
    });
    expect(proposal.note).toBe('The hero takes this red for its other accent parts too.');
    const after = accepted(proposal).config;
    expect(after.profile.bio[0]).toContain('**==fast==, friendly web apps**');
    expect(after.sections.find((s) => s.id === hero.id)!.style?.accent).toBe('#dc2626');
    expect(after.look).toEqual(demoConfig.look);
    expect(JSON.stringify(after)).not.toContain('The hero takes this red');
  });
});

describe('a wish that cannot be met', () => {
  it('comes back with a note and no change; the note is never written', async () => {
    const note = "I cannot change one word's size. I can make it bold instead.";
    const { proposal, requests } = await run(heroTarget, 'make my name 80px', { ...value(heroTarget), note });
    expect(requests[0]!.system).toMatch(/never return the value unchanged in silence/);
    expect(proposal.note).toBe(note);
    expect(proposal.proposed).toEqual(demoConfig);
  });

  it('every part with fields can say it: an item, the profile, the site, the look and the page', async () => {
    const experience = section('experience');
    for (const [scope, target] of [
      ['section', { sectionId: experience.id, item: 0 }],
      ['profile', {}],
      ['site', {}],
      ['look', { full: true }],
      ['page', {}]
    ] as const) {
      const r = await propose({
        config: demoConfig,
        scope,
        target,
        instruction: says('x', { reply: { ...(scopes[scope].read(demoConfig, target) as object), note: 'No.' } }),
        ask
      });
      if (!r.ok) throw new Error(`${scope}: ${r.message}`);
      expect(r.proposal.note, scope).toBe('No.');
      expect(r.proposal.proposed, scope).toEqual(demoConfig);
    }
  });
});
