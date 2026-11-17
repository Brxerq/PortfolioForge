import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { BUILTIN_GROUPS, Page, renderIssues, SCENE_WEATHER } from '@portfolioforge/engine';
import { THEME_IDS } from '@portfolioforge/schema';
import { themes } from '@portfolioforge/themes';
import { registry } from '../index';
import { heroDefaults, heroSchema } from './schema';

describe('hero scenes', () => {
  it('accepts an optional picture and rejects malformed references', () => {
    expect(heroSchema.safeParse(heroDefaults).success).toBe(true);
    expect(heroSchema.safeParse({ ...heroDefaults, scene: { asset: 'builtin:pixel-scene-alpine-lake' } }).success).toBe(
      true
    );
    expect(heroSchema.safeParse({ ...heroDefaults, scene: { asset: 'https://example.com/picture' } }).success).toBe(
      false
    );
  });

  it.each(THEME_IDS)('%s: scenes replace games in every hero layout; removing them restores games', (theme) => {
    const config = structuredClone(demoConfig);
    config.look = { ...config.look, ...themes[theme]!.defaults, theme, palette: themes[theme]!.palettes[0]!.id };
    const section = config.sections.find((s) => s.kind === 'hero')!;
    config.sections = [section];
    for (const variant of Object.keys(registry.hero!.variants)) {
      section.variant = variant;
      section.content = { ...heroDefaults, game: 'pairs', scene: { asset: 'builtin:pixel-scene-alpine-lake' } };
      expect(renderIssues(config, registry)).toEqual([]);
      const html = renderToStaticMarkup(createElement(Page, { config, registry }));
      expect(html).toContain('class="pf-hero-scene"');
      // The page links the scene's file (apps/site/app/scenes), not an embedded copy.
      expect(html).toContain('href="/scenes/pixel-scene-alpine-lake.webp"');
      expect(html).not.toContain('data:image/webp;base64,');
      expect(html).toContain('class="pf-scene-motion"');
      expect(html).not.toContain('class="pf-game-wrap"');
      // A scene alone, with no game picked, still draws.
      section.content = { ...heroDefaults, scene: { asset: 'builtin:pixel-scene-rainy-city' } };
      expect(renderToStaticMarkup(createElement(Page, { config, registry }))).toContain('class="pf-hero-scene"');
      section.content = { ...heroDefaults, game: 'pairs' };
      const restored = renderToStaticMarkup(createElement(Page, { config, registry }));
      expect(restored).not.toContain('pf-hero-scene');
      expect(restored).toContain('pf-game-wrap');
    }
  });

  it.each(BUILTIN_GROUPS.flatMap((g) => g.ids))('%s has weather confined to the hero scene', (id) => {
    const config = structuredClone(demoConfig);
    const section = config.sections.find((s) => s.kind === 'hero')!;
    section.content = { ...heroDefaults, scene: { asset: `builtin:${id}` } };
    const html = renderToStaticMarkup(createElement(Page, { config, registry }));
    expect(html).toContain(`data-effect="${SCENE_WEATHER[id]!.effect}"`);
    expect(html.match(/class="pf-scene-motion"/g)).toHaveLength(1);
    expect(html).toContain('aria-label="Pause"');
  });

  it('validates the chosen picture through the existing asset checks', () => {
    const config = structuredClone(demoConfig);
    const section = config.sections.find((s) => s.kind === 'hero')!;
    section.content = { ...heroDefaults, scene: { asset: 'builtin:missing-scene' } };
    expect(renderIssues(config, registry).some((issue) => issue.path.endsWith('.scene.asset'))).toBe(true);
  });

  // The Classic avatar effect shows an image; an inline SVG copied into one cannot load the scene's file.
  it.each(['', '/demo'])('a scene as the Classic avatar is an image of its file (base path "%s")', (basePath) => {
    const config = structuredClone(demoConfig);
    config.profile.avatar = { asset: 'builtin:scene-ink-ronin' };
    const section = config.sections.find((s) => s.kind === 'hero')!;
    section.variant = 'classic';
    section.content = { ...heroDefaults, showAvatar: true };
    config.sections = [section];
    const html = renderToStaticMarkup(createElement(Page, { config, registry, basePath }));
    expect(html).toMatch(new RegExp(`<img[^>]* src="${basePath}/scenes/scene-ink-ronin[.]webp"`));
  });
});
