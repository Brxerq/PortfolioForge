import { existsSync } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { PUT } from '../app/api/site/route';
import { en } from './i18n/en';
import { saveToSite } from './site-api';

describe('PUT /api/site with files that are not there', () => {
  let dir = '';
  beforeEach(async () => {
    dir = await mkdtemp(path.join(os.tmpdir(), 'pf-site-'));
    vi.stubEnv('PF_SITE_DIR', dir);
    // The builder page's own fetch, answered by the route.
    vi.stubGlobal('fetch', (_url: string, init: RequestInit) =>
      PUT(
        new Request('http://localhost:3321/api/site', {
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
    expect(said).toEqual({ ok: false, message: en.bar.missingFiles.replace('{list}', `${en.cvFile.label}, me`) });
    expect(existsSync(path.join(dir, 'portfolio.config.json'))).toBe(false);
  });
});
