import { describe, expect, it, vi } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { edit, start, undo, type History } from '../history';
import { MESSAGES } from '../i18n';
import { consent } from './consent';
import { fake, type FakeRule } from './providers/fake';
import { accept, propose } from './propose';
import { scopes, type ScopeId, type Target } from './scopes';
import { EDIT_LOOK, type Ask } from './types';

// A font, theme or page background wish sent to a section, the profile or the site goes on to the look in a second
// request. A colour wish on a section stays on that section (section-style.test.ts).
// Every request goes to the fake provider: no network, no key.

const ask: Ask = (request, signal) =>
  fake.ask(request, { key: '', model: 'fake-1', baseUrl: '' }, signal ?? new AbortController().signal);
const says = (instruction: string, rule: FakeRule) => `${instruction}\nFAKE ${JSON.stringify(rule)}`;

const hero = demoConfig.sections.find((s) => s.kind === 'hero')!;
const heroTarget: Target = { sectionId: hero.id, full: true };
const full = { full: true };
const red = { kind: 'custom' as const, base: '#dc2626', accent: '#dc2626' };
const design = {
  ...(scopes.look.read(demoConfig, full) as { look: PortfolioConfig['look'] }),
  look: { ...(scopes.look.read(demoConfig, {}) as object), palette: red }
};

const run = async (scope: ScopeId, target: Target, reply: unknown) => {
  const sent = vi.fn<Ask>(ask);
  const r = await propose({
    config: demoConfig,
    scope,
    target,
    instruction: says('a red page background', { reply, design }),
    ask: sent
  });
  return { r, requests: sent.mock.calls.map((c) => c[0]) };
};

describe('a page design wish handed on to the design', () => {
  it('from the hero: a second request on the look, with the hero as the hint; Accept is one Undo step', async () => {
    const { r, requests } = await run('section', heroTarget, {
      ...(scopes.section.read(demoConfig, heroTarget) as object),
      design: true
    });
    if (!r.ok) throw new Error(r.message);
    expect(requests).toHaveLength(2);
    expect(requests[0]!.system).toMatch(/set design to true/);
    // A colour is the section's own: the prompt keeps it away from the page design.
    expect(requests[0]!.system).toMatch(/never set design for a colour/);
    expect(requests[1]!.system.startsWith(EDIT_LOOK)).toBe(true);
    // "The header" is the hero unless the person says nav: the look's own prompt says so.
    expect(requests[1]!.system).toMatch(/"The header" means the hero/);
    expect(requests[1]!.user).toContain('clicked this part of it: the hero section');
    expect(requests[1]!.user).toContain('a red page background');
    expect(r.proposal.scope).toEqual({ id: 'look', target: expect.objectContaining({ full: true }) });
    expect(r.proposal.proposed.look.palette).toEqual(red);
    expect(r.proposal.proposed.sections).toEqual(demoConfig.sections);
    let history: History = start(demoConfig);
    accept(r.proposal, (key, update) => (history = edit(history, key, update(history.config), Date.now())));
    expect(history.past).toHaveLength(1);
    expect(history.config.look.palette).toEqual(red);
    expect(undo(history).config.look).toEqual(demoConfig.look);
  });

  it("a follow-up's feedback goes on with the instruction, since it may hold the wish", async () => {
    const sent = vi.fn<Ask>(ask);
    const value = scopes.section.read(demoConfig, heroTarget) as object;
    const r = await propose({
      config: demoConfig,
      scope: 'section',
      target: heroTarget,
      instruction: 'shorter',
      followUp: {
        previous: value,
        feedback: says('and a red page background', { reply: { ...value, design: true }, design })
      },
      ask: sent
    });
    if (!r.ok) throw new Error(r.message);
    const look = sent.mock.calls[1]![0];
    expect(look.system.startsWith(EDIT_LOOK)).toBe(true);
    expect(look.user).toContain('shorter\n\nand a red page background');
    expect(r.proposal.proposed.look.palette).toEqual(red);
  });

  it('from the profile and the site too; without the wish the value is written without the design key', async () => {
    for (const scope of ['profile', 'site'] as const) {
      const value = scopes[scope].read(demoConfig, {}) as object;
      const handed = await run(scope, {}, { ...value, design: true });
      if (!handed.r.ok) throw new Error(handed.r.message);
      expect(handed.r.proposal.scope?.id).toBe('look');
      const plain = await run(scope, {}, { ...value, design: false });
      if (!plain.r.ok) throw new Error(plain.r.message);
      expect(plain.requests).toHaveLength(1);
      expect(plain.r.proposal.proposed[scope]).not.toHaveProperty('design');
    }
  });

  it('only a whole section, the profile and the site can hand on: never an item, the look or the page', async () => {
    const offers = async (scope: ScopeId, target: Target) => {
      const sent = vi.fn<Ask>(async () => ({ ok: false, message: 'stop' }));
      await propose({ config: demoConfig, scope, target, instruction: 'x', ask: sent });
      return 'design' in ((sent.mock.calls[0]![0].schema as { properties?: object }).properties ?? {});
    };
    expect(await offers('section', heroTarget)).toBe(true);
    expect(await offers('profile', {})).toBe(true);
    expect(await offers('site', {})).toBe(true);
    const projects = demoConfig.sections.find((s) => s.kind === 'projects')!;
    expect(await offers('section', { sectionId: projects.id, item: 0 })).toBe(false);
    expect(await offers('look', full)).toBe(false);
    expect(await offers('page', {})).toBe(false);
  });

  it('the consent line names the design settings wherever a hand-off can happen', () => {
    const m = MESSAGES.en;
    const also = (scope: ScopeId, target: Target) => consent(demoConfig, scope, target, m).also;
    for (const [scope, target] of [
      ['section', heroTarget],
      ['profile', {}],
      ['site', {}]
    ] as const)
      expect(also(scope, target)).toContain(
        `. When you ask for fonts, the theme or a page background, it also sends ${m.consent.lookFull}`
      );
    // One list: the hero's name and headline are named once, not again in what every request reads.
    const hero = also('section', heroTarget);
    expect(hero.split(/\bname\b/)).toHaveLength(2);
    expect(hero.split(/\bheadline\b/)).toHaveLength(2);
    expect(hero).toContain('bio');
    expect(also('look', full)).not.toContain('When you ask for fonts');
    expect(also('page', {})).not.toContain('When you ask for fonts');
  });
});
