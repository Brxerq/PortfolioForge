import { describe, expect, it } from 'vitest';
import type { ThemeId } from '@portfolioforge/schema';
import type { ExperienceContent } from '../experience/schema';
import type { GalleryContent } from '../gallery/schema';
import { demoContent, renderSection } from './testing';

const THEMES: ThemeId[] = ['classic', 'terminal', 'forge', 'paper', 'studio'];

describe('lists of equal strings', () => {
  it.each(THEMES)('%s draws two equal bullet points and two equal skills', (theme) => {
    const content = structuredClone(demoContent('experience')) as ExperienceContent;
    const position = content.items[0]!.positions[0]!;
    position.highlights = ['Same bullet twice', 'Same bullet twice'];
    position.skills = ['Twin', 'Twin'];
    const { section } = renderSection(theme, 'experience', 'classic', content);
    expect(section.split('Same bullet twice').length - 1).toBeGreaterThanOrEqual(2);
    expect(section.split('Twin').length - 1).toBeGreaterThanOrEqual(2);
  });
});

describe('carousel without JavaScript', () => {
  it.each(['paper', 'terminal'] as const)('%s shows every picture in the static HTML', (theme) => {
    const content = { ...(demoContent('gallery') as GalleryContent), layout: 'carousel' as const };
    expect(content.items.length).toBeGreaterThan(1);
    const { section } = renderSection(theme, 'gallery', 'classic', content);
    const items = [...section.matchAll(/<li[^>]*data-pf-item="\d+"[^>]*>/g)].map((m) => m[0]);
    expect(items).toHaveLength(content.items.length);
    for (const li of items) expect(li).not.toMatch(/\shidden[\s=>]/);
  });
});
