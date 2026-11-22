import { afterEach, describe, expect, it, vi } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import type { PortfolioConfig } from '@portfolioforge/schema';
import type { Ask } from '../ai/types';
import { combine, localScore, type AiReview } from './index';
import { configHash, dropKeptSuggestion, keepReview, keptReview, review } from './review';

const good = {
  categories: { content: 80, seo: 60, accessibility: 90, design: 70 },
  suggestions: [
    { category: 'content', message: 'Say what you do first.', weight: 3, path: 'profile.bio', skill: 'rewrite-bio' },
    { category: 'seo', message: 'Nowhere to jump.', weight: 2, path: 'assets.me.alt' }
  ]
};
const answers = (reply: unknown) => vi.fn<Ask>(async () => ({ ok: true, value: reply }));

describe('the AI review', () => {
  it('scores each category and adds suggestions; a path no step shows is dropped', async () => {
    const ask = answers(good);
    const r = await review(demoConfig, ask);
    if (!r.ok) throw new Error(r.message);
    expect(r.review.categories).toEqual(good.categories);
    expect(r.review.suggestions.map((s) => [s.id, s.path])).toEqual([
      ['ai:0', 'profile.bio'],
      ['ai:1', undefined]
    ]);
    expect(r.review.configHash).toBe(configHash(demoConfig));
    expect(ask.mock.calls[0]![0].system).toMatch(/Never invent facts/);
  });

  it.each([
    { ...good, categories: { content: 1, seo: 1, accessibility: 1 } },
    { ...good, suggestions: [{ ...good.suggestions[0], skill: 'delete-everything' }] },
    'text'
  ])('refuses a reply that does not fit: %j', async (bad) => {
    expect(await review(demoConfig, answers(bad))).toMatchObject({
      ok: false,
      message: expect.stringMatching(/does not fit/)
    });
  });

  it('brings scores, weights and the list length inside their limits, which a schema mode may drop', async () => {
    const r = await review(
      demoConfig,
      answers({
        categories: { content: 85.5, seo: 101, accessibility: -3, design: 70 },
        suggestions: [
          { ...good.suggestions[0], weight: 0 },
          { ...good.suggestions[0], weight: 6 },
          ...Array.from({ length: 9 }, () => ({ ...good.suggestions[0], weight: 2.4 }))
        ]
      })
    );
    if (!r.ok) throw new Error(r.message);
    expect(r.review.categories).toEqual({ content: 86, seo: 100, accessibility: 0, design: 70 });
    expect(r.review.suggestions.map((s) => s.weight)).toEqual([1, 5, 2, 2, 2, 2, 2, 2, 2, 2]);
  });

  it('sends no picture files or previews', async () => {
    const withPicture: PortfolioConfig = {
      ...demoConfig,
      assets: {
        me: {
          path: 'uploads/me.webp',
          width: 10,
          height: 10,
          alt: 'Me',
          decorative: false,
          bytes: 10,
          placeholder: 'data:image/webp;base64,AAAA'
        }
      }
    };
    const ask = answers(good);
    await review(withPicture, ask);
    expect(ask.mock.calls[0]![0].user).not.toMatch(/uploads\/me|base64/);
  });
});

describe('configHash and the kept review', () => {
  afterEach(() => keepReview(null));

  it('is the same for the same config, whatever the key order, and changes with any value', () => {
    const reordered = JSON.parse(JSON.stringify({ ...demoConfig, profile: { ...demoConfig.profile } }));
    const flipped = Object.fromEntries(Object.entries(reordered).reverse()) as PortfolioConfig;
    expect(configHash(flipped)).toBe(configHash(demoConfig));
    expect(configHash({ ...demoConfig, site: { ...demoConfig.site, title: 'Other' } })).not.toBe(
      configHash(demoConfig)
    );
  });

  it('is kept after a change too, marked as no longer fresh, so its other suggestions stay', async () => {
    const r = await review(demoConfig, answers(good));
    if (!r.ok) throw new Error(r.message);
    keepReview(r.review);
    expect(keptReview(structuredClone(demoConfig))).toEqual({ ...r.review, fresh: true });
    expect(keptReview({ ...demoConfig, site: { ...demoConfig.site, title: 'Other' } })).toEqual({
      ...r.review,
      fresh: false
    });
    dropKeptSuggestion(r.review.suggestions[0]!.id);
    expect(keptReview(demoConfig)!.suggestions).toEqual(r.review.suggestions.slice(1));
    keepReview(null);
    expect(keptReview(demoConfig)).toBeUndefined();
  });

  it('tells apart two emoji that share a high surrogate', () => {
    const named = (name: string) => ({ ...demoConfig, profile: { ...demoConfig.profile, name } });
    expect(configHash(named('Hassaan 😀'))).not.toBe(configHash(named('Hassaan 😁')));
  });
});

describe('combine', () => {
  const local = localScore(demoConfig);
  const ai: AiReview = {
    categories: { content: 50, seo: 50, accessibility: 50, design: 50 },
    suggestions: [{ id: 'ai:0', category: 'design', message: 'More contrast.', weight: 2 }],
    configHash: configHash(demoConfig)
  };

  it('without a review is the local score itself', () => {
    expect(combine(local)).toBe(local);
  });

  it('mixes each category half and half, shows both parts, and keeps every suggestion', () => {
    const c = combine(local, ai);
    expect(c.ai).toBe(true);
    // The demo's local parts before rounding: content 1000/38 (one project link, weight 1, and 9 sample texts,
    // weight 3 each), seo 1000/16 (62.5), accessibility and design 100. Mixed with 50 each: 38.16, 56.25, 75, 75;
    // their mean 61.1. Rounding the local parts first would give 57 for seo.
    expect(c.categories).toEqual({ content: 38, seo: 56, accessibility: 75, design: 75 });
    expect(c.total).toBe(61);
    expect(c.parts).toEqual({ local: local.total, ai: 50 });
    expect(c.suggestions.map((s) => s.id)).toEqual([...local.suggestions.map((s) => s.id), 'ai:0']);
    expect(c.suggestions.at(-1)).toMatchObject({ check: 'ai', category: 'design' });
    expect(combine(local, ai)).toEqual(c);
  });

  it('a perfect local score and a perfect review give 100', () => {
    // Nothing to suggest is what makes the local score 100.
    const full = {
      ...local,
      suggestions: [],
      total: 100,
      categories: { content: 100, seo: 100, accessibility: 100, design: 100 }
    };
    expect(combine(full, { ...ai, categories: full.categories }).total).toBe(100);
  });
});
