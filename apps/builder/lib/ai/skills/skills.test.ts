import { describe, expect, it, vi } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { edit, setProfile, start, undo, type History } from '../../history';
import { localScore, suggestions } from '../../score';
import { contrast } from '../../score/checks/contrast';
import { accept, proposalFrom, runSkill, type Proposal } from '../propose';
import type { Ask } from '../types';
import { missingAlt, withAlt } from './fill-alt-text';
import { skills } from './index';

const skill = (id: string) => skills.find((s) => s.id === id)!;
/** An `ask` that answers `reply` at once, and records what was sent. */
const answers = (reply: unknown) => vi.fn<Ask>(async () => ({ ok: true, value: reply }));
const never = vi.fn<Ask>(async () => ({ ok: false, message: 'not asked' }));

function store(config: PortfolioConfig) {
  let history: History = start(config);
  const change = vi.fn((key: string, update: (c: PortfolioConfig) => PortfolioConfig) => {
    history = edit(history, key, update(history.config), Date.now());
  });
  return { change, get: () => history, undo: () => (history = undo(history)) };
}

/** Accept is one store change, so one Undo; returns the accepted config. */
function acceptOnce(p: Proposal, base: PortfolioConfig) {
  const s = store(base);
  expect(accept(p, s.change)).toEqual({ ok: true });
  expect(s.change).toHaveBeenCalledTimes(1);
  const after = s.get().config;
  s.undo();
  expect(s.get().config).toBe(base);
  return after;
}

const proposal = async (id: string, config: PortfolioConfig, ask: Ask = never) => {
  const r = await runSkill(skill(id), config, ask);
  if (!r.ok) throw new Error(r.message);
  return r.proposal;
};

const projects = demoConfig.sections.find((s) => s.kind === 'projects')!;
const firstProject = (c: PortfolioConfig) =>
  (c.sections.find((s) => s.id === projects.id)!.content as { items: { id: string; description?: string }[] })
    .items[0]!;
const custom = (base: string, accent: string): PortfolioConfig => ({
  ...demoConfig,
  look: { ...demoConfig.look, palette: { kind: 'custom', base, accent } }
});

describe('AI skills', () => {
  const bio = ['Hassaan builds web apps at Acme Labs and likes small tools that save time for everyone.'];
  const key = `${projects.id}/${firstProject(demoConfig).id}`;
  const cases: { id: string; good: unknown; bad: unknown[]; check: (c: PortfolioConfig) => void }[] = [
    {
      id: 'rewrite-bio',
      good: { bio },
      bad: [{ bio: [] }, { bio: ['x'.repeat(2001)] }, { bio, name: 'Other' }, 'text'],
      check: (c) => expect(c.profile.bio).toEqual(bio)
    },
    {
      id: 'tighten-projects',
      good: { items: [{ key, description: 'A short, clear line.' }] },
      bad: [{ items: [{ key, description: '' }] }, { items: [{ key: 'nope/nope', description: 'x' }] }, {}],
      check: (c) => expect(firstProject(c).description).toBe('A short, clear line.')
    },
    {
      id: 'fix-seo',
      good: {
        title: 'Hassaan, web developer',
        description: 'Hassaan builds web apps and small tools. See his projects.'
      },
      bad: [
        { title: 'Hi', description: 'Hassaan builds web apps and small tools. See his projects.' },
        { title: 'Hassaan, web developer', description: 'Too short.' },
        { title: 'Hassaan, web developer', description: 'x'.repeat(60), url: 'https://example.com' }
      ],
      check: (c) => expect(c.site.title).toBe('Hassaan, web developer')
    }
  ];

  for (const { id, good, bad, check } of cases) {
    it(`${id}: refuses a reply that does not fit, with the reason`, async () => {
      for (const reply of bad) {
        const r = await runSkill(skill(id), demoConfig, answers(reply));
        expect(r).toMatchObject({ ok: false, message: expect.stringMatching(/does not fit/) });
      }
    });

    it(`${id}: sends its data, and an accepted reply is one Undo step`, async () => {
      const ask = answers(good);
      const p = await proposal(id, demoConfig, ask);
      expect(ask).toHaveBeenCalledTimes(1);
      expect(ask.mock.calls[0]![0].system).toMatch(/Never invent facts/);
      expect(ask.mock.calls[0]![0].user).not.toContain(demoConfig.profile.email);
      check(acceptOnce(p, demoConfig));
    });
  }

  it('rewrite-bio sends nothing for an empty bio: there is nothing to rewrite', async () => {
    const ask = answers({ bio });
    const r = await runSkill(skill('rewrite-bio'), setProfile(demoConfig, { bio: [] }), ask);
    expect(r).toMatchObject({ ok: false, message: expect.stringMatching(/bio first/) });
    expect(ask).not.toHaveBeenCalled();
  });

  it('passes a Cancel on', async () => {
    const r = await runSkill(skill('fix-seo'), demoConfig, async () => ({
      ok: false,
      message: 'Cancelled',
      cancelled: true
    }));
    expect(r).toMatchObject({ ok: false, message: 'Cancelled' });
  });
});

describe('skills without AI', () => {
  it('improve-contrast: picks own colours that pass in light and dark, and the suggestion goes', async () => {
    const low = custom('#000000', '#777777');
    expect(contrast.run(low)).toHaveLength(1);
    const after = acceptOnce(await proposal('improve-contrast', low), low);
    expect(contrast.run(after)).toEqual([]);
    expect(localScore(after).total).toBeGreaterThan(localScore(low).total);
    expect(never).not.toHaveBeenCalled();
  });

  it('improve-contrast: refuses a built-in palette and colours that pass already', async () => {
    expect(await runSkill(skill('improve-contrast'), demoConfig, never)).toMatchObject({ ok: false });
    expect(await runSkill(skill('improve-contrast'), custom('#2d6a4f', '#e76f51'), never)).toMatchObject({
      ok: false,
      message: expect.stringMatching(/readable already/)
    });
  });

  it('fix-accessibility: the moving background goes and lively motion becomes subtle', async () => {
    const moving: PortfolioConfig = {
      ...demoConfig,
      look: { ...demoConfig.look, motion: 'lively', style: { ...demoConfig.look.style, canvas: 'stars' } }
    };
    const after = acceptOnce(await proposal('fix-accessibility', moving), moving);
    expect(after.look).toMatchObject({ motion: 'subtle', style: { canvas: 'none' } });
    const calm = { ...demoConfig, look: { ...demoConfig.look, motion: 'subtle' as const, style: {} } };
    expect(await runSkill(skill('fix-accessibility'), calm, never)).toMatchObject({ ok: false });
  });
});

describe('fill-alt-text (the list path: no provider reads pictures)', () => {
  const withPicture: PortfolioConfig = {
    ...demoConfig,
    profile: { ...demoConfig.profile, avatar: { asset: 'me' } },
    assets: { me: { path: 'uploads/me.webp', width: 10, height: 10, alt: '', decorative: false, bytes: 10 } }
  };

  it('lists the pictures to describe, and what the person typed is one Undo step', () => {
    expect(missingAlt(withPicture).map((p) => [p.asset, p.path])).toEqual([['me', 'profile.avatar']]);
    const r = proposalFrom(withPicture, withAlt(withPicture, { me: '  Hassaan at a desk ', other: 'x' }));
    if (!r.ok) throw new Error(r.message);
    const after = acceptOnce(r.proposal, withPicture);
    expect(after.assets.me!.alt).toBe('Hassaan at a desk');
    expect(Object.keys(after.assets)).toEqual(['me']);
    expect(missingAlt(after)).toEqual([]);
    expect(suggestions(after).some((s) => s.check === 'alt-text')).toBe(false);
    expect(localScore(after).total).toBeGreaterThan(localScore(withPicture).total);
  });

  it('a blank text changes nothing', () => {
    expect(withAlt(withPicture, { me: '  ' }).assets).toEqual(withPicture.assets);
  });
});
