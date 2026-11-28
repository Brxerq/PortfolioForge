import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { GAME_IDS } from '@portfolioforge/schema';
import { contrast, GAME_EN as t, themes } from '@portfolioforge/themes';
import { HeroGame, HeroGames } from './frame';
import { TouchPad } from './touch';
import { LOAD } from './loaders';
import { GAMES, gameText, heroGames } from './registry';
import { play, TUNES } from './sound';

describe('hero games', () => {
  it('has one entry for every id in GAME_IDS, and no other', () => {
    expect(Object.keys(GAMES).sort()).toEqual([...GAME_IDS].sort());
  });

  it('keeps every game module out of registry.ts, which the server hero reads', () => {
    // An import() there makes each 'use client' game a client reference: Next then ships all games with the page.
    const src = readFileSync(fileURLToPath(new URL('./registry.ts', import.meta.url)), 'utf8');
    expect(src).not.toMatch(/import\(/);
  });

  it.each([...GAME_IDS])('%s: its module loads a component', async (id) => {
    const mod = await LOAD[id]();
    expect(typeof mod.default).toBe('function');
  });

  it.each(GAME_IDS.filter((id) => GAMES[id].realtime))(
    '%s: the play area takes keys as an application, described by how to play',
    async (id) => {
      const { default: Game } = await LOAD[id]();
      const props = {
        running: false,
        onScore: () => {},
        onOver: () => {},
        label: 'Area',
        helpId: 'how',
        name: 'Hassaan',
        t
      };
      const html = renderToStaticMarkup(createElement(Game, props));
      expect(html).toMatch(/<canvas[^>]*role="application"[^>]*aria-label="Area"[^>]*aria-describedby="how"/);
      expect(html).not.toContain('role="img"');
    }
  );

  it.each([...GAME_IDS])('%s: the page draws a still frame with a name and instructions, and no game yet', (id) => {
    const html = renderToStaticMarkup(createElement(HeroGame, { id, name: 'Hassaan', t }));
    expect(html).toContain('role="group"');
    expect(html).toContain(gameText(t, id).label);
    // The person's name is on the scoreboard.
    expect(html).toContain('<span class="pf-game-name">Hassaan</span>');
    expect(html).toContain('pf-game-poster');
    expect(html).not.toContain('<canvas');
    // The server does not know the motion setting: the help shows, and a game that moves has no Play yet.
    expect(html).toContain(gameText(t, id).help);
    expect(html).not.toContain('Motion is off');
    expect(html.includes('>Play<')).toBe(!GAMES[id].realtime);
  });
  it('has a Sound switch, on by default, and plays nothing where the browser has no audio', () => {
    const html = renderToStaticMarkup(createElement(HeroGame, { id: 'pairs', name: 'Hassaan', t }));
    expect(html).toMatch(/aria-pressed="true"[^>]*>Sound</);
    expect(() => play('point')).not.toThrow();
    for (const notes of Object.values(TUNES)) for (const hz of notes) expect(hz).toBeGreaterThan(0);
  });

  it.each([...GAME_IDS])('%s: has key caps, a touch hint and the texts of the bar', (id) => {
    const g = gameText(t, id);
    expect(g.keys.length).toBeGreaterThan(0);
    for (const k of g.keys) {
      expect(k.caps.length).toBeGreaterThan(0);
      expect(k.label).not.toBe('');
    }
    expect(g.touch).not.toBe('');
    expect(g.venue).not.toBe('');
    expect(g.rules).not.toBe('');
    const html = renderToStaticMarkup(createElement(HeroGame, { id, name: 'Hassaan', t }));
    for (const k of g.keys) for (const c of k.caps) expect(html).toContain(`<kbd>${c}</kbd>`);
    expect(html).toContain(g.touch.replace(/'/g, '&#x27;'));
    // The scoreboard shows before Play: three cells.
    expect(html.match(/class="pf-game-(team|clock)"/g)).toHaveLength(3);
  });

  it('shows `games` as tabs when it has 2 or more, else `game` alone', () => {
    expect(heroGames({})).toBeNull();
    expect(heroGames({ game: 'pairs' })).toEqual({ ids: ['pairs'], first: 'pairs' });
    expect(heroGames({ game: 'pairs', games: [] })).toEqual({ ids: ['pairs'], first: 'pairs' });
    // One ticked game shows that game (no tabs), as the editor says.
    expect(heroGames({ games: ['cricket'] })).toEqual({ ids: ['cricket'], first: 'cricket' });
    expect(heroGames({ game: 'pairs', games: ['cricket'] })).toEqual({ ids: ['cricket'], first: 'cricket' });
    expect(heroGames({ games: ['football', 'cricket'] })).toEqual({ ids: ['football', 'cricket'], first: 'football' });
    // `game` opens first when it is one of the tabs; a game not in the list is not shown.
    expect(heroGames({ game: 'cricket', games: ['football', 'cricket'] })).toEqual({
      ids: ['football', 'cricket'],
      first: 'cricket'
    });
    expect(heroGames({ game: 'pairs', games: ['football', 'cricket'] })?.first).toBe('football');
    // Twice the same game is one tab.
    expect(heroGames({ game: 'pairs', games: ['football', 'football'] })).toEqual({
      ids: ['football'],
      first: 'football'
    });
  });

  it('draws one pressed tab per game, and no tabs for one game', () => {
    const tabs = renderToStaticMarkup(
      createElement(HeroGames, { ids: ['football', 'volleyball', 'cricket'], first: 'volleyball', name: 'Hassaan', t })
    );
    expect(tabs.match(/class="pf-game-tab"/g)).toHaveLength(3);
    expect(tabs).toMatch(/aria-pressed="true">Volleyball</);
    expect(tabs.match(/aria-pressed="false"/g)?.length).toBeGreaterThanOrEqual(2);
    const one = renderToStaticMarkup(createElement(HeroGames, { ids: ['pairs'], first: 'pairs', name: 'Hassaan', t }));
    expect(one).not.toContain('pf-game-tab');
  });

  it('draws touch buttons as real named buttons, the main one last in a cluster, all off while not running', () => {
    const buttons = [
      { name: t.chip, label: t.chip, icon: 'chip', down: () => {} },
      { name: t.jump, label: t.jump, icon: 'jump', down: () => {} },
      { name: t.kick, label: t.kick, icon: 'kick', down: () => {} }
    ] as const;
    const on = renderToStaticMarkup(createElement(TouchPad, { buttons: [...buttons], on: true, cluster: true }));
    expect(on.match(/<button type="button" class="pf-game-disc"/g)).toHaveLength(3);
    for (const b of buttons) expect(on).toContain(`aria-label="${b.name}"`);
    expect(on.match(/data-main/g)).toHaveLength(1);
    expect(on).toMatch(/data-main="" aria-label="Kick"/);
    expect(on).not.toContain('disabled');
    const off = renderToStaticMarkup(createElement(TouchPad, { buttons: [...buttons], on: false }));
    expect(off.match(/disabled=""/g)).toHaveLength(3);
    expect(off).not.toContain('data-main');
  });

  // As in the app: the games with round touch buttons have match settings (a gear) before Play; full screen shows
  // only once the game pops out.
  it.each(GAME_IDS)('%s: match settings only for the games with round touch buttons', (id) => {
    const html = renderToStaticMarkup(createElement(HeroGame, { id, name: 'Hassaan', t }));
    const pads = id === 'football' || id === 'volleyball' || id === 'cricket';
    expect(GAMES[id].pads === true).toBe(pads);
    expect(GAMES[id].match !== undefined).toBe(pads);
    expect(html.includes('pf-game-gear" aria-haspopup="dialog" aria-expanded="false"')).toBe(pads);
    expect(html.includes(t.fullScreen)).toBe(false);
  });

  it('draws Arabic-script text in the body font, so its letters join', () => {
    // One line per rule, however the formatter wraps a long selector.
    const css = readFileSync(fileURLToPath(new URL('./games.css', import.meta.url)), 'utf8').replace(/\s+/g, ' ');
    const rule = css.split(':is(:lang(ar), :lang(ur), :lang(fa)) :is(')[1]?.split('}')[0] ?? '';
    for (const part of ['.pf-game-tab', '.pf-game-board', '.pf-game-bar', '.pf-game-panel', '.pf-game-disc'])
      expect(rule).toContain(part);
    expect(rule).toContain('font-family: var(--font-body)');
  });

  // The pads games' own dark panel (pads.css): its text and Play pass AA too.
  it('keeps the text of the pads games readable on their fixed dark panel', () => {
    const css = readFileSync(fileURLToPath(new URL('./pads.css', import.meta.url)), 'utf8');
    const v = (name: string) => css.match(new RegExp(`--${name}: (#[0-9a-f]{6});`))![1]!;
    for (const [fg, bg] of [
      ['fg', 'surface'],
      ['fg-muted', 'surface'],
      ['fg', 'surface-2'],
      ['fg-muted', 'bg'],
      ['accent-fg', 'accent']
    ])
      expect(contrast(v(fg!), v(bg!)), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
  });

  // Text in the game and the colours under it (games.css): each pair must pass AA on every Classic palette.
  const TEXT = [
    ['fg-muted', 'surface', 'bar text, how to play, scoreboard sides'],
    ['fg', 'surface', 'venue, rules, result line'],
    ['fg', 'surface-2', 'key caps, clock, picked tab'],
    ['fg-muted', 'bg', 'tabs'],
    ['accent-fg', 'accent', 'Play']
  ] as const;
  it.each(TEXT)('%s on %s (%s) passes 4.5:1 on every Classic palette, light and dark', (fg, bg) => {
    for (const palette of themes.classic!.palettes)
      for (const mode of ['light', 'dark'] as const) {
        const t = palette[mode];
        expect(contrast(t[fg], t[bg]), `${palette.id} ${mode}`).toBeGreaterThanOrEqual(4.5);
      }
  });
});
