import { describe, expect, it, vi } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { registry } from '@portfolioforge/sections';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { check } from '../check';
import { edit, start, undo, type History } from '../history';
import { accept } from './propose';
import { BUDGET, chunks, readTexts, texts, translateSite } from './translate';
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
const sent = (r: AskRequest) => readTexts(r.user);
/** A "translation" that keeps the length, links, numbers and marks: the first letter becomes Ü. */
const mangle = (t: string) => t.replace(/\p{L}/u, 'Ü');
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
    for (const path of texted)
      expect(path).not.toMatch(
        /\.(id|kind|variant|href|asset|handle|email|date|start|end|company|school|issuer|quote)$/
      );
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
    // A refusal names the place in the form's words, not the key the text was sent under.
    const r = await translateSite({ config: linked, language: 'es', ask: translator(drop) });
    expect(r).toMatchObject({ ok: false, message: expect.stringMatching(/Profile › Headline: /) });
  });

  it('a link with CJK text right after it is the same link', async () => {
    const config = { ...demoConfig, profile: { ...demoConfig.profile, bio: ['Visit https://example.com today.'] } };
    const to = translator((t) =>
      Object.fromEntries(
        Object.entries(t).map(([k, v]) => [k, v.startsWith('Visit') ? '访问https://example.com今天。' : mangle(v)])
      )
    );
    const r = await translateSite({ config, language: 'zh-Hans', ask: to });
    expect(r.ok).toBe(true);
  });

  it('refuses a link whose target gains a non-ASCII character, as the page would follow it', async () => {
    const config = {
      ...demoConfig,
      profile: { ...demoConfig.profile, bio: ['See [my notes](https://example.com/notes).'] }
    };
    const to = translator((t) =>
      Object.fromEntries(
        Object.entries(t).map(([k, v]) => [
          k,
          v.startsWith('See') ? 'Ver [mis notas](https://example.com。example.org/notes).' : mangle(v)
        ])
      )
    );
    expect((await translateSite({ config, language: 'es', ask: to })).ok).toBe(false);
  });

  it('refuses a reply that changes a number or a mark', async () => {
    const source = 'Since 2019 I build **fast** *sites* ==now==.';
    const config = { ...demoConfig, profile: { ...demoConfig.profile, bio: [source] } };
    const bio = (to: string) =>
      translator((t) => Object.fromEntries(Object.entries(t).map(([k, v]) => [k, v === source ? to : mangle(v)])));
    for (const to of [
      'Desde 2018 hago **rápidos** *sitios* ==ya==.',
      'Desde 2019 hago rápidos *sitios* ==ya==.',
      'Desde 2019 hago **rápidos** sitios ==ya==.',
      'Desde 2019 hago **rápidos** *sitios* ya.'
    ])
      expect(await translateSite({ config, language: 'es', ask: bio(to) })).toMatchObject({ ok: false });
    const ok = await translateSite({
      config,
      language: 'es',
      ask: bio('Desde 2019 hago **rápidos** *sitios* ==ya==.')
    });
    expect(ok.ok && ok.proposal.proposed.profile.bio).toEqual(['Desde 2019 hago **rápidos** *sitios* ==ya==.']);
  });

  it('a text with <content> in it comes back exactly as it went', async () => {
    const headline = 'I write <content> and </content> tags';
    const config = { ...demoConfig, profile: { ...demoConfig.profile, headline } };
    const ask = vi.fn(translator());
    const r = await translateSite({ config, language: 'es', ask });
    expect(ask.mock.calls[0]![0].user).not.toContain('&lt;');
    expect(r.ok && r.proposal.proposed.profile.headline).toBe(mangle(headline));
  });

  it('shortens only the texts over their limit, keeping the rest of the part', async () => {
    const { headline } = demoConfig.profile;
    let calls = 0;
    // The first reply has the headline far too long; the shortening request asks for the headline alone.
    const ask = vi.fn<Ask>(async (req) => {
      calls++;
      const long = (v: string) => (v === headline && calls === 1 ? `${mangle(v)}${'!'.repeat(400)}` : mangle(v));
      return { ok: true, value: Object.fromEntries(Object.entries(sent(req)).map(([k, v]) => [k, long(v)])) };
    });
    const r = await translateSite({ config: demoConfig, language: 'es', ask });
    if (!r.ok) throw new Error(r.message);
    expect(Object.values(sent(ask.mock.calls[1]![0]))).toEqual([headline]);
    expect(ask.mock.calls[1]![0].user).toMatch(/Shorten each one/);
    expect(r.proposal.proposed.profile.headline).toBe(mangle(headline));
    expect(r.proposal.proposed.profile.bio).toEqual(demoConfig.profile.bio.map(mangle));
    // Still too long after shortening: refused, named by place and limit.
    const stubborn = translator((t) =>
      Object.fromEntries(Object.entries(t).map(([k, v]) => [k, v === headline ? 'x'.repeat(400) : mangle(v)]))
    );
    expect(await translateSite({ config: demoConfig, language: 'es', ask: stubborn })).toMatchObject({
      ok: false,
      message: expect.stringMatching(/still too long.*Profile › Headline \(at most 160 characters\)/)
    });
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

describe('translate as a language', () => {
  it('keeps the site text and adds the translation as one more language', async () => {
    const r = await translateSite({ config: demoConfig, language: 'de', ask: translator(), into: true });
    if (!r.ok) throw new Error(r.message);
    const { proposed } = r.proposal;
    expect(proposed.site.language).toBe(demoConfig.site.language);
    expect(proposed.profile).toEqual(demoConfig.profile);
    const de = proposed.translations?.find((t) => t.language === 'de');
    expect(de?.texts[demoConfig.profile.headline]).toBe(mangle(demoConfig.profile.headline));
    expect(check(proposed).issues).toEqual([]);
  });

  it('sends only the texts with no translation yet, and drops the ones whose source is gone', async () => {
    const config: PortfolioConfig = {
      ...demoConfig,
      translations: [{ language: 'de', texts: { [demoConfig.profile.headline]: 'Entwickler', 'An old text': 'Alt' } }]
    };
    const ask = vi.fn(translator());
    const r = await translateSite({ config, language: 'de', ask, into: true });
    if (!r.ok) throw new Error(r.message);
    const asked = ask.mock.calls.flatMap(([req]) => Object.values(sent(req)));
    expect(asked).not.toContain(demoConfig.profile.headline);
    const de = r.proposal.proposed.translations![0]!.texts;
    expect(de[demoConfig.profile.headline]).toBe('Entwickler');
    expect(Object.hasOwn(de, 'An old text')).toBe(false);
  });

  it('refuses the main language as a language, and replacing the text with one the site has', async () => {
    const ask = vi.fn(translator());
    const main = await translateSite({ config: demoConfig, language: 'en', ask, into: true });
    expect(main.ok).toBe(false);
    const config = { ...demoConfig, translations: [{ language: 'de', texts: {} }] };
    expect((await translateSite({ config, language: 'de', ask })).ok).toBe(false);
    expect(ask).not.toHaveBeenCalled();
  });
});
