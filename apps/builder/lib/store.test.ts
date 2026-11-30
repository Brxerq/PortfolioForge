import { afterEach, describe, expect, it, vi } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { serializeConfig, type PortfolioConfig } from '@portfolioforge/schema';
import { check } from './check';
import { setProfile } from './history';

// The store reads browser storage and asks /api/site once. These tests give it both and watch `site`, the
// state that decides whether "Save to site" may write apps/site.

const meta = (hex: string) => ({
  path: `uploads/${hex}.webp`,
  width: 10,
  height: 10,
  alt: 'A picture',
  decorative: false,
  bytes: 1
});
const saved = setProfile(demoConfig, { headline: 'The page saved in apps/site' });

const storage = (start: Record<string, string> = {}) => {
  const map = new Map(Object.entries(start));
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k)
  };
};

/** A fresh store. `site` is the reply to GET /api/site; resolve it later with the returned `answer`. */
async function makeStore(draft: string | null, site?: Response, more: Record<string, string> = {}) {
  vi.resetModules();
  vi.stubGlobal('localStorage', storage(draft === null ? more : { 'pf-builder-config': draft, ...more }));
  vi.stubGlobal('sessionStorage', storage());
  let answer: (r: Response) => void = () => undefined;
  const reply = new Promise<Response>((resolve) => (answer = resolve));
  if (site) answer(site);
  const fetch = vi.fn(() => reply);
  vi.stubGlobal('fetch', fetch);
  const { getStore } = await import('./store');
  return { store: getStore(), fetch, answer };
}
const settle = () => new Promise((r) => setTimeout(r, 0));
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('the store and the saved site', () => {
  it('a usable draft is the person’s work: the site is not read and Save may write', async () => {
    const { store, fetch } = await makeStore(serializeConfig(saved), undefined, { 'pf-builder-at-site': '1' });
    expect(store.get()).toMatchObject({ site: 'ok', restoreFailed: false });
    expect(store.get().history.config.profile.headline).toBe('The page saved in apps/site');
    expect(fetch).not.toHaveBeenCalled();
  });

  it('no draft and no saved site (404): the demo, and Save may write', async () => {
    const { store } = await makeStore(null, Response.json({ error: 'No saved config yet' }, { status: 404 }));
    expect(store.get().site).toBe('reading');
    await settle();
    expect(store.get()).toMatchObject({ site: 'ok', siteError: '' });
    expect(store.get().history.config).toEqual(demoConfig);
  });

  it('no draft and a site that cannot be read (500): Save stays off and says why', async () => {
    const { store } = await makeStore(
      null,
      Response.json({ error: 'The saved config could not be read. EIO' }, { status: 500 })
    );
    await settle();
    expect(store.get()).toMatchObject({ site: 'failed', siteError: 'The saved config could not be read. EIO' });
    store.siteKnown();
    expect(store.get().site).toBe('ok');
  });

  it('a draft that cannot be read is no draft: the site is read before Save may write', async () => {
    const { store, fetch } = await makeStore('{ not json', Response.json({ config: saved }));
    expect(store.get()).toMatchObject({ site: 'reading', restoreFailed: true });
    await settle();
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(store.get().site).toBe('ok');
    expect(store.get().history.config.profile.headline).toBe('The page saved in apps/site');
  });

  it('edits made while the site is read: the site wins, the notice says so, and Undo brings them back', async () => {
    const { store, answer } = await makeStore(null);
    store.change('profile', (c) => setProfile(c, { headline: 'Typed while reading' }));
    answer(Response.json({ config: saved }));
    await settle();
    expect(store.get()).toMatchObject({ site: 'ok', loadedOver: true });
    expect(store.get().history.config.profile.headline).toBe('The page saved in apps/site');
    store.undo();
    expect(store.get().history.config.profile.headline).toBe('Typed while reading');
    store.dismissLoadedOver();
    expect(store.get().loadedOver).toBe(false);
  });
});

describe('the mode the person picked', () => {
  const look = (c: PortfolioConfig, mode: PortfolioConfig['look']['mode']) => ({ ...c, look: { ...c.look, mode } });

  it('is kept next to the draft over a reload, ends with an Undo, and is dropped by Load from site', async () => {
    vi.useFakeTimers();
    const { store } = await makeStore(serializeConfig(saved), undefined, { 'pf-builder-at-site': '1' });
    expect(store.get().pickedMode).toBeUndefined();
    store.change('look:mode', (c) => look(c, 'dark'));
    expect(store.get().pickedMode).toBe('dark');
    // A theme switch is not a pick, even when it changes the mode.
    store.change('theme:paper', (c) => look({ ...c, look: { ...c.look, theme: 'paper' } }, 'light'));
    expect(store.get().pickedMode).toBeUndefined();
    store.undo();
    // Undo back to the picked dark: the saved pick ended at the switch, so it stays ended.
    expect(store.get().pickedMode).toBeUndefined();
    store.change('look:mode', (c) => look(c, 'light'));
    vi.runAllTimers();
    expect(localStorage.getItem('pf-builder-picked-mode')).toBe('light');
    const draft = localStorage.getItem('pf-builder-config')!;
    const again = await makeStore(draft, undefined, { 'pf-builder-picked-mode': 'light' });
    expect(again.store.get().pickedMode).toBe('light');
    again.store.change('load-site', () => saved);
    expect(again.store.get().pickedMode).toBeUndefined();
    vi.runAllTimers();
    expect(localStorage.getItem('pf-builder-picked-mode')).toBeNull();
  });

  it('a saved pick the draft does not have is no pick', async () => {
    const { store } = await makeStore(serializeConfig(look(saved, 'system')), undefined, {
      'pf-builder-picked-mode': 'dark'
    });
    expect(store.get().pickedMode).toBeUndefined();
  });
});

describe('saved', () => {
  it('drops the uploads the save deleted from the draft and from Undo and Redo', async () => {
    const withLoose = { ...demoConfig, assets: { aaaaaaaaaaaaaaaa: meta('aaaaaaaaaaaaaaaa') } };
    const showing = setProfile(withLoose, { avatar: { asset: 'aaaaaaaaaaaaaaaa' } });
    expect(check(showing).issues).toEqual([]);
    const { store } = await makeStore(serializeConfig(withLoose));
    // A step that shows the upload, then one that stops showing it: the upload is now unused.
    store.change('avatar', () => showing);
    store.change('avatar-again', () => withLoose);
    expect(store.get().history.past).toHaveLength(2);
    const kept: PortfolioConfig = { ...withLoose, assets: {} };
    store.saved(withLoose, kept);
    const { history } = store.get();
    expect(history.config.assets).toEqual({});
    // The step that showed the deleted file is gone; the other one no longer lists it.
    expect(history.past).toHaveLength(1);
    expect(history.past.every((c) => !('aaaaaaaaaaaaaaaa' in c.assets))).toBe(true);
    store.undo();
    expect(store.get().history.config.profile.avatar).toEqual(demoConfig.profile.avatar);
  });

  it('drops an upload that only a Redo step shows, as the save deleted its file too', async () => {
    const { store } = await makeStore(serializeConfig(demoConfig));
    store.stage('aaaaaaaaaaaaaaaa', meta('aaaaaaaaaaaaaaaa'));
    store.change('avatar', (c) => setProfile(c, { avatar: { asset: 'aaaaaaaaaaaaaaaa' } }));
    store.undo();
    const sent = store.get().history.config;
    expect(store.get().history.future).toHaveLength(1);
    store.saved(sent, sent);
    expect(store.get().history.future).toHaveLength(0);
  });

  it('keeps an upload the draft started using while the save ran', async () => {
    const withLoose = { ...demoConfig, assets: { aaaaaaaaaaaaaaaa: meta('aaaaaaaaaaaaaaaa') } };
    const { store } = await makeStore(serializeConfig(withLoose));
    store.change('avatar', (c) => setProfile(c, { avatar: { asset: 'aaaaaaaaaaaaaaaa' } }));
    store.saved(withLoose, { ...withLoose, assets: {} });
    expect(Object.keys(store.get().history.config.assets)).toEqual(['aaaaaaaaaaaaaaaa']);
  });
});

describe('unsavedToSite (the warning on leaving)', () => {
  it('the untouched demo loses nothing; an edit does', async () => {
    const { store, answer } = await makeStore(null);
    const { unsavedToSite } = await import('./store');
    answer(Response.json({ error: 'No saved config yet' }, { status: 404 }));
    await settle();
    expect(unsavedToSite(store.get())).toBe(false);
    store.change('profile', (c) => setProfile(c, { headline: 'New' }));
    expect(unsavedToSite(store.get())).toBe(true);
  });

  it('the page read from the site is saved; a problem is never saved', async () => {
    const { store } = await makeStore(null, Response.json({ config: saved }));
    const { unsavedToSite } = await import('./store');
    await settle();
    expect(unsavedToSite(store.get())).toBe(false);
    store.change('profile', (c) => setProfile(c, { name: '' }));
    expect(store.get().issues.length).toBeGreaterThan(0);
    expect(unsavedToSite(store.get())).toBe(true);
  });

  it('after Save to site, and after a reload of that draft, nothing is unsaved', async () => {
    vi.useFakeTimers();
    const { store } = await makeStore(serializeConfig(demoConfig));
    const { unsavedToSite } = await import('./store');
    // A draft with no mark may differ from the site.
    expect(unsavedToSite(store.get())).toBe(true);
    store.change('profile', (c) => setProfile(c, { headline: 'Saved now' }));
    const sent = store.get().valid;
    store.saved(sent, sent);
    expect(unsavedToSite(store.get())).toBe(false);
    vi.runAllTimers();
    const draft = localStorage.getItem('pf-builder-config')!;
    expect(localStorage.getItem('pf-builder-at-site')).toBe('1');
    // The same draft read again, with its mark: still saved, and the site is not read.
    const again = await makeStore(draft, undefined, { 'pf-builder-at-site': '1' });
    expect(unsavedToSite(again.store.get())).toBe(false);
    expect(again.fetch).not.toHaveBeenCalled();
  });

  it('a draft with no mark is compared with the site, and the draft stays as it is', async () => {
    const same = await makeStore(serializeConfig(saved), Response.json({ config: saved }));
    const { unsavedToSite } = await import('./store');
    await settle();
    expect(same.fetch).toHaveBeenCalledTimes(1);
    expect(unsavedToSite(same.store.get())).toBe(false);
    expect(same.store.get()).toMatchObject({ site: 'ok', loadedOver: false });

    const other = await makeStore(serializeConfig(demoConfig), Response.json({ config: saved }));
    const again = await import('./store');
    await settle();
    expect(again.unsavedToSite(other.store.get())).toBe(true);
    expect(other.store.get().history.config).toEqual(demoConfig);

    // No saved site: the untouched demo loses nothing.
    const none = await makeStore(serializeConfig(demoConfig), Response.json({ error: 'none' }, { status: 404 }));
    const third = await import('./store');
    await settle();
    expect(third.unsavedToSite(none.store.get())).toBe(false);
  });
});

describe('the draft in this browser', () => {
  it('a picture replaced in one field does not stop the draft saving (BLD-1)', async () => {
    vi.useFakeTimers();
    const { store } = await makeStore(serializeConfig(saved), undefined, { 'pf-builder-at-site': '1' });
    const fresh = (hex: string) => ({ ...meta(hex), alt: '' });
    store.stage('aaaaaaaaaaaaaaaa', fresh('aaaaaaaaaaaaaaaa'));
    store.change('avatar', (c) => setProfile(c, { avatar: { asset: 'aaaaaaaaaaaaaaaa' } }));
    store.stage('bbbbbbbbbbbbbbbb', fresh('bbbbbbbbbbbbbbbb'));
    store.change('avatar', (c) => setProfile(c, { avatar: { asset: 'bbbbbbbbbbbbbbbb' } }));
    // The picture in use still asks for its alt text; the replaced one no longer does.
    expect(store.get().issues.map((i) => i.path)).toEqual(['assets.bbbbbbbbbbbbbbbb.alt']);
    store.change('alt', (c) => ({
      ...c,
      assets: { ...c.assets, bbbbbbbbbbbbbbbb: meta('bbbbbbbbbbbbbbbb') }
    }));
    store.change('profile', (c) => setProfile(c, { headline: 'Edited after the new picture' }));
    expect(store.get().issues).toEqual([]);
    vi.runAllTimers();
    expect(store.get().save).toBe('saved');
    const again = await makeStore(localStorage.getItem('pf-builder-config'), undefined, { 'pf-builder-at-site': '1' });
    expect(again.store.get().restoreFailed).toBe(false);
    expect(again.store.get().history.config.profile.headline).toBe('Edited after the new picture');
    expect(again.store.get().history.config.profile.avatar).toEqual({ asset: 'bbbbbbbbbbbbbbbb' });
  });

  it('takes the draft another tab saved, as one Undo step, and does not write it back (BLD-3)', async () => {
    const page = new EventTarget();
    vi.stubGlobal('window', page);
    const { store } = await makeStore(serializeConfig(saved), undefined, { 'pf-builder-at-site': '1' });
    const theirs = serializeConfig(setProfile(saved, { headline: 'Edited in the other tab' }));
    localStorage.setItem('pf-builder-config', theirs);
    localStorage.removeItem('pf-builder-at-site');
    page.dispatchEvent(Object.assign(new Event('storage'), { key: 'pf-builder-config', newValue: theirs }));
    expect(store.get().history.config.profile.headline).toBe('Edited in the other tab');
    expect(store.get().atSite).toBe(serializeConfig(saved));
    store.undo();
    expect(store.get().history.config.profile.headline).toBe('The page saved in apps/site');
    // The same draft again (this tab's own write coming back) changes nothing.
    store.redo();
    const before = store.get().history;
    page.dispatchEvent(Object.assign(new Event('storage'), { key: 'pf-builder-config', newValue: theirs }));
    expect(store.get().history).toBe(before);
  });

  it('a save still waiting is written when the page goes away (BLD-8)', async () => {
    vi.useFakeTimers();
    const page = new EventTarget();
    vi.stubGlobal('window', page);
    const { store } = await makeStore(serializeConfig(saved), undefined, { 'pf-builder-at-site': '1' });
    store.change('profile', (c) => setProfile(c, { headline: 'Typed just before a reload' }));
    expect(store.get().save).toBe('pending');
    page.dispatchEvent(new Event('pagehide'));
    expect(store.get().save).toBe('saved');
    expect(localStorage.getItem('pf-builder-config')).toContain('Typed just before a reload');
  });
});
