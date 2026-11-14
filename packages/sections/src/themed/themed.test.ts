import { createElement } from 'react';
import { describe, expect, it } from 'vitest';
import { STYLE_OPTIONS, STYLE_PARTS, THEME_IDS, type SectionKind, type ThemeId } from '@portfolioforge/schema';
import { themes } from '@portfolioforge/themes';
import { registry } from '../index';
import { exempt, themed } from './index';
import { expectEditHooks, renderSection, underClassicRoot, unmappedKinds } from './testing';

const mapped = (Object.entries(themed) as [ThemeId, NonNullable<(typeof themed)[ThemeId]>][]).flatMap(([theme, map]) =>
  Object.entries(map).flatMap(([kind, layouts]) =>
    Object.entries(layouts ?? {}).map(([variant, layout]) => ({ theme, kind: kind as SectionKind, variant, layout }))
  )
);

describe('theme layouts (themed/<theme>/)', () => {
  it('every theme with a map is a built theme other than Classic', () => {
    for (const theme of Object.keys(themed)) {
      expect(THEME_IDS).toContain(theme);
      expect(theme).not.toBe('classic');
      expect(themes[theme as ThemeId]).toBeDefined();
    }
  });

  // A themed id must be one of the kind's own variants, so validate and the JSON Schema accept it in every theme.
  it("each layout's variant id is one of its kind's own variants", () => {
    for (const { theme, kind, variant } of mapped)
      expect(Object.keys(registry[kind]!.variants), `${theme} ${kind}`).toContain(variant);
  });

  // A section keeps its variant across themes, and the builder's Layout list and the AI read the theme's ids, so a
  // theme that maps a kind maps every variant id of it (one component may serve several).
  it("a theme that maps a kind maps every one of the kind's variant ids", () => {
    for (const [theme, map] of Object.entries(themed))
      for (const [kind, layouts] of Object.entries(map ?? {}))
        if (Object.keys(layouts ?? {}).length)
          expect(Object.keys(layouts!).sort(), `${theme} ${kind}`).toEqual(
            Object.keys(registry[kind as SectionKind]!.variants).sort()
          );
  });

  it("no layout is one of Classic's components, and no two themes share one", () => {
    const classic = new Set(Object.values(registry).flatMap((d) => Object.values(d!.variants).map((v) => v.Component)));
    const owner = new Map<unknown, ThemeId>();
    for (const { theme, kind, variant, layout } of mapped) {
      expect(classic.has(layout.Component), `${theme} ${kind} ${variant} is a Classic component`).toBe(false);
      const other = owner.get(layout.Component);
      expect(other === undefined || other === theme, `${theme} ${kind} ${variant} is also ${other}'s`).toBe(true);
      owner.set(layout.Component, theme);
    }
  });

  it.each(mapped.map((m) => [`${m.theme} ${m.kind} ${m.variant}`, m] as const))(
    '%s keeps the edit hooks',
    (_, { theme, kind, variant }) => expectEditHooks(theme, kind, variant)
  );

  // Wave 3 turns this on: every kind has its own layout in every theme but Classic.
  it('each theme lists its exempt kinds with a reason, and maps none of them', () => {
    expect(Object.keys(exempt).sort()).toEqual(Object.keys(themed).sort());
    for (const [theme, kinds] of Object.entries(exempt) as [ThemeId, Partial<Record<SectionKind, string>>][])
      for (const [kind, reason] of Object.entries(kinds)) {
        expect(registry[kind as SectionKind], kind).toBeDefined();
        expect(reason.trim(), `${theme} ${kind}`).not.toBe('');
        expect(themed[theme]?.[kind as SectionKind], `${theme} maps ${kind}`).toBeUndefined();
      }
  });

  it.todo('every kind is mapped in terminal, forge, paper and studio', () => {
    for (const theme of ['terminal', 'forge', 'paper', 'studio'] as const)
      expect(unmappedKinds(theme).filter((k) => !exempt[theme]?.[k])).toEqual([]);
  });

  // The helper itself: a layout that drops the hooks fails it; an unmapped kind (its own variant) passes it.
  it('expectEditHooks catches a layout without the hooks', () => {
    const about = registry.about!;
    const bare = { label: 'Bare', Component: () => createElement('p', null, 'no hooks') };
    registry.about = { ...about, themed: { ...about.themed, terminal: { classic: bare } } };
    try {
      expect(() => expectEditHooks('terminal', 'about')).toThrow(/data-pf-item|data-slot/);
    } finally {
      registry.about = about;
    }
  });

  it('underClassicRoot finds an open data-classic ancestor only', () => {
    const at = (html: string) => underClassicRoot(html, html.indexOf('<section'));
    expect(at('<div data-classic=""><main><img src="a"/><br><section>')).toBe(true);
    expect(at('<div data-classic=""></div><main><section>')).toBe(false);
    expect(at('<div title="data-classic"><section>')).toBe(false);
    expect(at('<div data-classic-x=""><section>')).toBe(false);
  });

  it.each(Object.keys(themes).flatMap((t) => unmappedKinds(t as ThemeId).map((k) => [t, k] as const)))(
    '%s %s (no own layout yet) keeps the edit hooks',
    (theme, kind) => expectEditHooks(theme as ThemeId, kind)
  );

  it('lists the kinds a theme does not map yet', () => {
    expect(unmappedKinds('classic')).toEqual(Object.keys(registry));
    for (const theme of Object.keys(themed) as ThemeId[])
      expect(unmappedKinds(theme).length + Object.keys(themed[theme]!).length).toBe(Object.keys(registry).length);
  });
});

// Each theme's page carries the root the shared part rules key on, so every part option reaches it. The CSS half
// (an option's rule exists) is packages/themes/src/classic/style-parts.test.ts.
describe.each(Object.values(themes).map((t) => [t!.id, t!] as const))('theme %s', (id, theme) => {
  it('its page wraps the sections in data-classic', () => {
    const { page, start } = renderSection(id, 'about', 'classic');
    expect(page.lastIndexOf('data-classic', start)).toBeGreaterThan(-1);
  });

  it('lists only real parts and options', () => {
    for (const part of theme.parts ?? STYLE_PARTS) expect(STYLE_OPTIONS).toHaveProperty(part);
  });
});
