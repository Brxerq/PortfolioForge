import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { GAME_IDS } from '@portfolioforge/schema';
import { HeroGame } from './frame';
import { GAMES } from './registry';

describe('hero games', () => {
  it('has one entry for every id in GAME_IDS, and no other', () => {
    expect(Object.keys(GAMES).sort()).toEqual([...GAME_IDS].sort());
  });

  it.each([...GAME_IDS])('%s: its module loads a component', async (id) => {
    const mod = await GAMES[id].load();
    expect(typeof mod.default).toBe('function');
  });

  it.each([...GAME_IDS])('%s: the page draws a still frame with a name and instructions, and no game yet', (id) => {
    const html = renderToStaticMarkup(createElement(HeroGame, { id }));
    expect(html).toContain('role="group"');
    expect(html).toContain(GAMES[id].label);
    expect(html).toContain('pf-game-poster');
    expect(html).not.toContain('<canvas');
    // The server sees no motion setting, so a game that moves says it does not run until the browser knows.
    expect(html).toContain(GAMES[id].realtime ? 'Motion is off' : GAMES[id].help);
  });
});
