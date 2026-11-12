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

  it('reports unknown and custom palettes and font pairs', () => {
    const c = structuredClone(demoConfig);
    c.look.palette = { kind: 'custom', base: '#112233', accent: '#ff8800' };
    c.look.fonts = 'comic';
    expect(paths(c)).toEqual(['look.palette', 'look.fonts']);
  });

  it('reports bad section content with its full path', () => {
    const c = structuredClone(demoConfig);
    c.sections[0]!.content = { showAvatar: true, showAvailability: true, ctas: [{ label: 'x', href: 'javascript:x' }] };
    expect(paths(c)).toEqual(['sections[0].content.ctas[0].href']);
    c.sections[0]!.variant = 'nope';
    expect(paths(c)).toEqual(['sections[0].variant', 'sections[0].content.ctas[0].href']);
  });
});
