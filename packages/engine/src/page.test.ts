import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { registry } from '@portfolioforge/sections';
import { renderIssues } from './index';

const paths = (c: PortfolioConfig) => renderIssues(c, registry).map((i) => i.path);

describe('renderIssues', () => {
  it('passes the demo config', () => {
    expect(renderIssues(demoConfig, registry)).toEqual([]);
  });

  it('reports what would otherwise fall back silently', () => {
    const c = structuredClone(demoConfig);
    c.look.theme = 'studio';
    c.profile.avatar = { asset: 'builtin:nope' };
    c.sections[0]!.variant = 'nope';
    expect(paths(c)).toEqual(['look.theme', 'profile.avatar.asset', 'sections[0].variant']);
  });

  it('names the section content path and its allowed keys for an unknown key', () => {
    const c = structuredClone(demoConfig);
    (c.sections[0]!.content as Record<string, unknown>).colour = 'red';
    const [issue] = renderIssues(c, registry);
    expect(issue?.path).toBe('sections[0].content');
    expect(issue?.message).toMatch(/^Unknown key "colour"\. Allowed: \w+/);
  });

  it('reports unknown palettes and font pairs', () => {
    const c = structuredClone(demoConfig);
    c.look.palette = 'nope';
    c.look.fonts = 'comic';
    expect(paths(c)).toEqual(['look.palette', 'look.fonts']);
  });

  it('accepts own colours when the theme can make them', () => {
    const c = structuredClone(demoConfig);
    c.look.palette = { kind: 'custom', base: '#112233', accent: '#ff8800' };
    expect(paths(c)).toEqual([]);
  });

  it('reports a missing picture inside a section', () => {
    const c = structuredClone(demoConfig);
    const i = c.sections.findIndex((s) => s.kind === 'projects');
    const content = c.sections[i]!.content as { items: { cover?: { asset: string }; gallery?: { asset: string }[] }[] };
    content.items[0]!.cover = { asset: 'builtin:nope' };
    content.items[0]!.gallery = [{ asset: 'not-uploaded' }];
    expect(paths(c)).toEqual([
      `sections[${i}].content.items[0].cover.asset`,
      `sections[${i}].content.items[0].gallery[0].asset`
    ]);
  });

  it('reports bad section content with its full path', () => {
    const c = structuredClone(demoConfig);
    c.sections[0]!.content = { showAvatar: true, showAvailability: true, ctas: [{ label: 'x', href: 'javascript:x' }] };
    expect(paths(c)).toEqual(['sections[0].content.ctas[0].href']);
    c.sections[0]!.variant = 'nope';
    expect(paths(c)).toEqual(['sections[0].variant', 'sections[0].content.ctas[0].href']);
  });
});

describe('buildTokenCss', () => {
  it('sets --canvas-color only when the person picked one', async () => {
    const { buildTokenCss } = await import('./tokens');
    const c = structuredClone(demoConfig);
    expect(buildTokenCss(c)).not.toContain('--canvas-color');
    c.look.colors = { canvas: '#ff0000' };
    expect(buildTokenCss(c)).toContain('--canvas-color:#ff0000');
  });

  it('re-colours only the parts the person picked a colour for', async () => {
    const { buildTokenCss } = await import('./tokens');
    const c = structuredClone(demoConfig);
    expect(buildTokenCss(c)).not.toContain('.pf-btn{');
    c.look.colors = { button: '#ff0000' };
    expect(buildTokenCss(c)).toContain('[data-classic] .pf-btn{--colors-accent-50:');
    expect(buildTokenCss(c)).not.toContain("[data-slot='tag']{");
  });
});

describe('htmlAttributes', () => {
  it('sets every style part as a kebab-case attribute, defaulting to the first option', async () => {
    const { htmlAttributes } = await import('./tokens');
    const c = structuredClone(demoConfig);
    c.look.style = { avatarRing: 'dashed' };
    const attrs = htmlAttributes(c) as Record<string, string>;
    expect(attrs['data-avatar-ring']).toBe('dashed');
    expect(attrs['data-avatar']).toBe('circle');
    expect(attrs['data-button-hover']).toBe('sheen');
  });
});
