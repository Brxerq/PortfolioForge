import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { BUILTINS, Page } from '@portfolioforge/engine';
import { registry } from '../index';
import { projectsSchema } from './schema';

const builtin = { asset: `builtin:${Object.keys(BUILTINS)[0]}` };
const item = (gallery?: { asset: string }[]) => ({
  id: 'demo',
  title: 'Demo Project',
  role: 'Design and build',
  skills: [],
  client: false,
  ...(gallery ? { gallery } : {})
});
const render = (gallery?: { asset: string }[]) =>
  renderToStaticMarkup(
    createElement(Page, {
      config: {
        ...demoConfig,
        sections: [
          { id: 'x', kind: 'projects', variant: 'classic', enabled: true, content: { items: [item(gallery)] } }
        ]
      },
      registry
    })
  );

describe('project gallery', () => {
  it('takes up to 24 pictures', () => {
    expect(projectsSchema.safeParse({ items: [item(Array(24).fill(builtin))] }).success).toBe(true);
    expect(projectsSchema.safeParse({ items: [item(Array(25).fill(builtin))] }).success).toBe(false);
  });

  it('draws a named button for each picture, and one dialog with a close button', () => {
    const html = render([builtin, builtin]);
    expect(html).toContain('aria-label="Open picture 1 of 2 of Demo Project"');
    expect(html).toContain('aria-label="Open picture 2 of 2 of Demo Project"');
    expect(html.match(/<dialog/g)).toHaveLength(1);
    expect(html).toContain('aria-label="Close"');
    expect(html).toContain('aria-label="Next picture"');
  });

  it('draws nothing without pictures, and refuses a picture that does not exist', () => {
    expect(render()).not.toContain('<dialog');
    expect(() => render([{ asset: 'not-there' }])).toThrow('sections[0].content.items[0].gallery[0].asset');
  });
});
