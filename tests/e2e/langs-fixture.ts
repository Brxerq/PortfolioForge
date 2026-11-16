// Builds a copy of apps/site with two more languages under a sub-path, once per e2e run (globalSetup), so the
// language pages can be checked as static files. apps/site, its config and apps/site/out are never touched.
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

/** The copy sits beside apps/site in depth, so its `../../packages` and `../../tsconfig.base.json` still resolve. */
export const LANGS_DIR = path.resolve('test-results', 'site-langs');
export const LANGS_OUT = path.join(LANGS_DIR, 'out');
/** The sub-path the copy is built for. */
export const LANGS_BASE = '/repo';

/** Demo texts in two more languages. Demo data only. */
export const LANGS_TEXTS = {
  ar: { 'Full-stack developer': 'مطور متكامل', Experience: 'الخبرة', Projects: 'المشاريع' },
  'zh-Hant': { 'Full-stack developer': '全端開發者', Experience: '經歷', Projects: '專案' }
};

export default function buildLanguagesFixture() {
  const site = path.resolve('apps', 'site');
  rmSync(LANGS_DIR, { recursive: true, force: true });
  mkdirSync(LANGS_DIR, { recursive: true });
  for (const f of ['app', 'lib', 'public'])
    cpSync(path.join(site, f), path.join(LANGS_DIR, f), {
      recursive: true,
      filter: (src) => !src.endsWith('.test.ts')
    });
  for (const f of ['package.json', 'next.config.ts', 'tailwind.config.cjs', 'postcss.config.mjs', 'tsconfig.json'])
    cpSync(path.join(site, f), path.join(LANGS_DIR, f));
  // The same packages as apps/site. A junction needs no admin rights on Windows; deleting it keeps its target.
  symlinkSync(path.join(site, 'node_modules'), path.join(LANGS_DIR, 'node_modules'), 'junction');
  const config = JSON.parse(readFileSync(path.join(site, 'portfolio.config.json'), 'utf8'));
  config.site.url = `https://example.com${LANGS_BASE}/`;
  // One visitor theme: the build stubs the other themes (lib/theme-alias.ts), and site-languages.spec.ts switches to it.
  config.look.visitorThemes = ['terminal'];
  config.translations = Object.entries(LANGS_TEXTS).map(([language, texts]) => ({ language, texts }));
  writeFileSync(path.join(LANGS_DIR, 'portfolio.config.json'), JSON.stringify(config, null, 2));
  execFileSync(
    process.execPath,
    [createRequire(path.join(site, 'package.json')).resolve('next/dist/bin/next'), 'build'],
    {
      cwd: LANGS_DIR,
      env: { ...process.env, PAGES_BASE_PATH: LANGS_BASE.slice(1), NEXT_TELEMETRY_DISABLED: '1' },
      stdio: 'inherit'
    }
  );
}
