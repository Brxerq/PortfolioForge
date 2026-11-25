import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { Page, visitorConfig } from '@portfolioforge/engine';
import type { SectionKind } from '@portfolioforge/schema';
import { themes } from '@portfolioforge/themes';
import { words } from '@portfolioforge/themes/words/paper';
import { registry } from '../../index';
import type { ExperienceContent } from '../../experience/schema';
import { expectEditHooks } from '../testing';
import { paper } from './index';
import { dropCap } from './kit';

const TIER1: SectionKind[] = [
  'hero',
  'about',
  'experience',
  'projects',
  'skills',
  'education',
  'socials',
  'contact',
  'stats'
];

describe('Paper layouts, tier 1', () => {
  it.each(TIER1)('%s has its own layout for every variant, none of them Classic’s', (kind) => {
    const own = paper[kind]!;
    expect(Object.keys(own).sort()).toEqual(Object.keys(registry[kind]!.variants).sort());
    const classic = new Set(Object.values(registry[kind]!.variants).map((v) => v.Component));
    for (const layout of Object.values(own)) expect(classic.has(layout.Component)).toBe(false);
  });

  it.each(TIER1.flatMap((kind) => Object.keys(paper[kind]!).map((v) => [kind, v] as const)))(
    '%s %s keeps the edit hooks',
    (kind, variant) => expectEditHooks('paper', kind, variant)
  );
});

describe('Paper right to left', () => {
  const config = visitorConfig({ ...demoConfig, site: { ...demoConfig.site, language: 'ar' } }, themes.paper!);
  const page = renderToStaticMarkup(createElement(Page, { config, registry }));

  it('draws its own words in Arabic', () => {
    for (const key of ['contents', 'top'] as const) expect(page).toContain(words.ar[key]);
    expect(page).not.toContain(words.en.contents);
  });
  it('sets the name in the title page and again in the colophon, isolated', () => {
    expect(page.match(/<bdi>Hassaan<\/bdi>/g)?.length).toBeGreaterThanOrEqual(2);
  });
  it('the CSS uses logical properties only', () => {
    const css = readFileSync(
      fileURLToPath(new URL('../../../../themes/src/paper/paper.css', import.meta.url)),
      'utf8'
    ).replace(/\/\*[\s\S]*?\*\//g, '');
    expect(css).not.toMatch(/(margin|padding|border)-(left|right)\b|text-align:\s*(left|right)|float:\s*(left|right)/);
    // The one physical `left` cancels the shared separator's 200vw stripe.
    expect(css.match(/\bleft:\s*[^;]+/g) ?? []).toEqual(['left: 0']);
    expect(css).not.toMatch(/\bright:/);
  });
});

describe('Paper drop cap', () => {
  it('sinks a long first paragraph, one that opens on a letter and an apostrophe too (the reference sinks "I’")', () => {
    const rest = ' a developer'.repeat(12);
    expect(dropCap('I am' + rest, 0)).toBe('pp-drop');
    expect(dropCap('I’m' + rest, 0)).toBe('pp-drop');
    expect(dropCap("**I'm**" + rest, 0)).toBe('pp-drop');
    expect(dropCap('I am' + rest, 1)).toBeUndefined();
  });
});

describe('Paper about sign-off', () => {
  const render = (about: Record<string, boolean>, heroAvailability = true) => {
    const sections = demoConfig.sections.map((s) =>
      s.kind === 'about'
        ? { ...s, content: { ...(s.content as object), ...about } }
        : s.kind === 'hero'
          ? { ...s, content: { ...(s.content as object), showAvailability: heroAvailability } }
          : s
    );
    const config = visitorConfig({ ...demoConfig, sections } as typeof demoConfig, themes.paper!);
    return renderToStaticMarkup(createElement(Page, { config, registry }));
  };
  const signOff = (page: string) => /<p class="pp-signoff">(.*?)<\/p>/.exec(page)?.[1] ?? '';

  it('showLocation puts the place in the sign-off, and takes it out', () => {
    expect(signOff(render({ showLocation: true }))).toContain('pp-signoff-place');
    expect(signOff(render({ showLocation: false }))).not.toContain('pp-signoff-place');
  });

  it('showAvailability says it in the sign-off when the hero does not, and the toggle takes it out', () => {
    const availability = demoConfig.profile.availability!;
    expect(signOff(render({ showAvailability: true }, false))).toContain(availability);
    expect(signOff(render({ showAvailability: false }, false))).not.toContain(availability);
    expect(signOff(render({ showAvailability: true }, true))).not.toContain(availability);
  });
});

describe('the front page headline', () => {
  const page = (config: typeof demoConfig) =>
    renderToStaticMarkup(createElement(Page, { config: visitorConfig(config, themes.paper!), registry }));
  it('is the current main job title at its company, as the reference', () => {
    const job = (demoConfig.sections.find((s) => s.kind === 'experience')!.content as ExperienceContent).items.find(
      (item) => !item.side && !item.positions[0]?.end
    )!;
    expect(page(demoConfig)).toContain(
      words.en.jobAt.replace('{role}', job.positions[0]!.title).replace('{company}', job.company)
    );
  });
  it("keeps the person's own headline: first in the deck", () => {
    const one = { ...demoConfig, profile: { ...demoConfig.profile, flipHeadlines: undefined } };
    expect(page(one)).toMatch(new RegExp(`pp-deck[^>]*>${demoConfig.profile.headline}<`));
  });
  it('is the headline without a current job', () => {
    const none = { ...demoConfig, sections: demoConfig.sections.filter((s) => s.kind !== 'experience') };
    expect(page(none)).toMatch(new RegExp(`pp-headline[^>]*>${demoConfig.profile.headline}<`));
  });
});
