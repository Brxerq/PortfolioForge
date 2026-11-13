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
    const html = renderToStaticMarkup(createElement(HeroGame, { id, name: 'Hassaan' }));
    expect(html).toContain('role="group"');
    expect(html).toContain(GAMES[id].label);
    // The person's name is on the scoreboard.
    expect(html).toContain('<span class="pf-game-name">Hassaan</span>');
    expect(html).toContain('pf-game-poster');
    expect(html).not.toContain('<canvas');
    // The server does not know the motion setting: the help shows, and a game that moves has no Play yet.
    expect(html).toContain(GAMES[id].help);
    expect(html).not.toContain('Motion is off');
    expect(html.includes('>Play<')).toBe(!GAMES[id].realtime);
  });
});
