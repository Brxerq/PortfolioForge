import { existsSync } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { PUT } from '../app/api/site/route';
import { en } from './i18n/en';
import { fill } from './i18n';
import { saveToSite } from './site-api';
import { siteFolder } from './site-files';

describe('PUT /api/site with files that are not there', () => {
  let dir = '';
  beforeEach(async () => {
    dir = await mkdtemp(path.join(os.tmpdir(), 'pf-site-'));
    vi.stubEnv('PF_SITE_DIR', dir);
    // The builder page's own fetch, answered by the route.
    vi.stubGlobal('fetch', (url: string, init: RequestInit) =>
      PUT(
        new Request(new URL(url, 'http://localhost:3321'), {
          ...init,
          headers: { ...init.headers, host: 'localhost:3321', origin: 'http://localhost:3321' }
        })
      )
    );
  });
  afterEach(async () => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    await rm(dir, { recursive: true, force: true });
  });

  it('names the CV and each picture, in words the builder can translate, and writes nothing', async () => {
    const config = {
      ...demoConfig,
      site: { ...demoConfig.site, cv: { path: 'uploads/0123456789abcdef.pdf' } },
      assets: {
        me: { path: 'uploads/fedcba9876543210.webp', width: 10, height: 10, bytes: 10, alt: 'Me', decorative: false }
      }
    };
    config.profile = { ...config.profile, avatar: { asset: 'me' } };
    const said = await saveToSite(config as typeof demoConfig);
    // Each picture says where the page uses it, so the person knows which one to upload again.
    expect(said).toEqual({
      ok: false,
      message: en.bar.missingFiles.replace('{list}', `${en.cvFile.label}, ${en.bar.steps.profile} · Avatar (me)`)
    });
    expect(existsSync(path.join(dir, 'portfolio.config.json'))).toBe(false);
  });

  it('a save names the folder it wrote: the one in PF_SITE_DIR, else apps/site as before', async () => {
    const said = await saveToSite(demoConfig);
    expect(said).toMatchObject({ ok: true, folder: path.resolve(dir) });
    expect(existsSync(path.join(dir, 'portfolio.config.json'))).toBe(true);
    expect(fill(en.bar.savedToSite, { folder: path.resolve(dir) })).toContain(`Saved to ${path.resolve(dir)}.`);

    vi.stubEnv('PF_SITE_DIR', '');
    expect(siteFolder()).toBe('apps/site');
    expect(fill(en.bar.savedToSite, { folder: siteFolder() })).toBe(
      'Saved to apps/site. Run pnpm build:site to publish.'
    );
    expect(fill(en.bar.loadedFromSite, { folder: siteFolder() })).toBe(
      'Loaded from apps/site. Undo brings your edits back.'
    );
  });
});
