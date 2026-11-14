import { describe, expect, it, vi } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { registry } from '@portfolioforge/sections';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { check } from '../check';
import { edit, start, undo, type History } from '../history';
import { accept } from './propose';
import { BUDGET, chunks, texts, translateSite } from './translate';
import type { Ask, AskRequest } from './types';

/** The demo, with one section of every kind and an uploaded picture with alt text. */
const every: PortfolioConfig = {
  ...demoConfig,
  sections: [
    ...demoConfig.sections,
    ...Object.values(registry).map((d, i) => ({
      id: `kind-${i}`,
      kind: d!.kind,
      variant: Object.keys(d!.variants)[0]!,
      enabled: true,
      content: d!.defaults
    }))
  ],
  assets: {
    photo: {
      path: 'uploads/photo.webp',
      width: 10,
      height: 10,
      alt: 'A smith at the anvil',
      decorative: false,
      bytes: 1
    }
  }
};

/** The texts a request sends, read back from its fenced JSON. */
const sent = (r: AskRequest) =>
  JSON.parse(/<content>\n([\s\S]*?)\n<\/content>/.exec(r.user)![1]!) as Record<string, string>;
/** A "translation" that keeps the length and the links: the first letter becomes Ü. */
const mangle = (t: string) => `Ü${t.slice(1)}`;
const translator =
  (
    change: (texts: Record<string, string>) => unknown = (t) =>
      Object.fromEntries(Object.entries(t).map(([k, v]) => [k, mangle(v)]))
  ): Ask =>
  async (r) => ({ ok: true, value: change(sent(r)) });

/** Every leaf of a value as "path": value. */
const leaves = (v: unknown, at = ''): [string, unknown][] =>
  v && typeof v === 'object' ? Object.entries(v).flatMap(([k, x]) => leaves(x, at ? `${at}.${k}` : k)) : [[at, v]];

describe('translate the site', () => {
  it('translates every text and changes nothing else: ids, links, dates, pictures, choices stay', async () => {
    expect(check(every).issues).toEqual([]);
    const ask = vi.fn(translator());
    const r = await translateSite({ config: every, language: 'es', ask });
    if (!r.ok) throw new Error(r.message);
    const { base, proposed } = r.proposal;
    expect(base).toBe(every);
    expect(proposed.site.language).toBe('es');
    expect(check(proposed).issues).toEqual([]);
    const texted = new Set(texts(every).flatMap((p) => p.entries.map((e) => e.path.join('.'))));
    const after = new Map(leaves(proposed));
    for (const [path, before] of leaves(every)) {
      if (path === 'site.language') continue;
      if (texted.has(path)) expect([path, after.get(path)]).toEqual([path, mangle(before as string)]);
      else expect([path, after.get(path)]).toEqual([path, before]);
    }
    // What is never a text to translate.
    for (const path of texted) expect(path).not.toMatch(/\.(id|kind|variant|href|asset|handle|email|date|start|end)$/);
    expect(texted).toContain('assets.photo.alt');
    expect(texted).toContain('profile.headline');
    expect(texted).toContain('sections.6.title');
    // One request per part at least, one after another.
    expect(ask).toHaveBeenCalledTimes(chunks(every).length);
  });

  it('keeps the name as written unless asked', () => {
    const paths = (name: boolean) => texts(demoConfig, name)[0]!.entries.map((e) => e.path.join('.'));
    expect(paths(false)).not.toContain('profile.name');
    expect(paths(true)).toContain('profile.name');
  });

  it('sends the same text once and writes it to every place', async () => {
    const r = await translateSite({ config: demoConfig, language: 'de', ask: translator() });
    if (!r.ok) throw new Error(r.message);
    const stack = demoConfig.sections.findIndex((s) => s.kind === 'skills');
    const groups = (c: PortfolioConfig) => (c.sections[stack]!.content as { items: { group: string }[] }).items;
    const chunk = chunks(demoConfig).find((c) => c.part === demoConfig.sections[stack]!.id)!;
    expect(Object.values(chunk.texts).length).toBeLessThan(chunk.at && Object.values(chunk.at).flat().length);
    expect(groups(r.proposal.proposed).map((i) => i.group)).toEqual(groups(demoConfig).map((i) => mangle(i.group)));
  });

  it('splits a part over the budget into several requests and says which one is on its way', async () => {
    const long = 'Word '.repeat(300).trim();
    const big = {
      ...demoConfig,
      profile: { ...demoConfig.profile, bio: Array.from({ length: 10 }, (_, i) => `${i} ${long}`) }
    };
    const head = chunks(big).filter((c) => c.part === 'profile');
    expect(head.length).toBeGreaterThan(1);
    for (const c of head) expect(Object.values(c.texts).join('').length).toBeLessThanOrEqual(BUDGET + long.length + 3);
    const progress = vi.fn();
    const r = await translateSite({ config: big, language: 'fr', ask: translator(), onProgress: progress });
    expect(r.ok).toBe(true);
    const count = chunks(big).length;
    expect(progress.mock.calls).toEqual(Array.from({ length: count }, (_, i) => [i + 1, count]));
  });

  it('refuses a reply with a key not asked for, a missing key or a changed link, after one retry', async () => {
    const add = (t: Record<string, string>) => ({ ...t, id: 'other' });
    const drop = (t: Record<string, string>) => Object.fromEntries(Object.entries(t).slice(1));
    const link = (t: Record<string, string>) =>
      Object.fromEntries(
        Object.entries(t).map(([k, v]) => [k, v.replace(/https:\/\/[^\s)]+/g, 'https://example.org')])
      );
    const linked = {
      ...demoConfig,
      profile: { ...demoConfig.profile, bio: ['See [my notes](https://example.com/notes).'] }
    };
    for (const change of [add, drop, link]) {
      const ask = vi.fn(translator(change));
      const r = await translateSite({ config: linked, language: 'es', ask });
      expect(r.ok).toBe(false);
      // The first request and its one retry; the other parts are not asked.
      expect(ask).toHaveBeenCalledTimes(2);
    }
    // A text over its limit is named by its field, not by the key it was sent under.
    const long = (t: Record<string, string>) => ({ ...t, t0: 'x'.repeat(5000) });
    const r = await translateSite({ config: linked, language: 'es', ask: translator(long) });
    expect(r).toMatchObject({ ok: false, message: expect.stringMatching(/profile\.headline: /) });
  });

  it('refuses a language tag the site does not take, without asking', async () => {
    const ask = vi.fn(translator());
    expect(await translateSite({ config: demoConfig, language: 'Spanish', ask })).toMatchObject({ ok: false });
    expect(ask).not.toHaveBeenCalled();
  });

  it('one Cancel stops every request', async () => {
    const control = new AbortController();
    // Cancel is pressed while the first request runs; its reply still arrives.
    const ask = vi.fn<Ask>(async (r) => {
      control.abort();
      return { ok: true, value: sent(r) };
    });
    const r = await translateSite({ config: demoConfig, language: 'es', ask, signal: control.signal });
    expect(r).toMatchObject({ ok: false, cancelled: true });
    expect(ask).toHaveBeenCalledTimes(1);
  });

  it('Accept is one Undo step, and Undo brings back the language and every text', async () => {
    const r = await translateSite({ config: demoConfig, language: 'ar', ask: translator() });
    if (!r.ok) throw new Error(r.message);
    let history: History = start(demoConfig);
    const change = vi.fn((key: string, update: (c: PortfolioConfig) => PortfolioConfig) => {
      history = edit(history, key, update(history.config), Date.now());
    });
    expect(accept(r.proposal, change)).toEqual({ ok: true });
    expect(change).toHaveBeenCalledTimes(1);
    expect(history.past).toHaveLength(1);
    expect(history.config.site.language).toBe('ar');
    history = undo(history);
    expect(history.config).toBe(demoConfig);
  });
});
