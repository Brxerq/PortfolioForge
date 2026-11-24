import type { GameId } from '@portfolioforge/schema';
import { GAME_EN, type ColorTokens } from '@portfolioforge/themes';
import { README_GAMES } from './games-data';
import { blocks, cricket, football, pairs, themedGame, volleyball } from './recorded';

/** The sans type of the card, for a game's body and display words. */
const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";

/**
 * A short looping clip of each hero game for the GitHub README's header card: the game's own art, moved through a
 * recording of its demo player (`pnpm gen:readme-games`, recorded.ts), by CSS only (an image on GitHub runs no
 * script). Every moving group has class `w`, so the card's reduced-motion rule stops it, and each group is drawn where
 * the recording starts: without the CSS (look.motion "none", reduced motion) the clip is a still frame of the game.
 * Nothing is random: the same config gives the same file.
 */
export function gameClip(
  id: GameId,
  tokens: ColorTokens,
  animate: boolean,
  mode: 'light' | 'dark',
  font: string,
  name: string,
  vars: Record<string, string> = {}
) {
  const clip = drawn(id, tokens, animate, mode === 'dark', font, name, vars);
  // The game's id on the clip, so a reader of the file (and the tests) can tell which game it shows.
  return { ...clip, body: `<g data-game="${id}">${clip.body}</g>` };
}

function drawn(
  id: GameId,
  tokens: ColorTokens,
  animate: boolean,
  dark: boolean,
  font: string,
  name: string,
  vars: Record<string, string>
): { css: string; body: string; height?: number } {
  if (id === 'football') return football(dark, tokens, font, name, animate);
  if (id === 'cricket') return cricket(dark, tokens, font, name, animate, GAME_EN);
  if (id === 'volleyball')
    return volleyball(
      dark,
      tokens,
      font,
      name,
      animate,
      GAME_EN.firstTo.replace('{n}', String(README_GAMES.volleyball.target))
    );
  if (id === 'pairs') return pairs(tokens, font, name, animate, GAME_EN.moves);
  if (id === 'blocks') return blocks(tokens, font, name, animate, GAME_EN.moves, vars);
  return themedGame(id, dark, tokens, { mono: font, body: SANS, display: SANS }, name, animate, GAME_EN.score);
}

/** The game the hero opens with, as on the site: the first ticked game, or `game` when it is ticked. */
export function firstGame(content: { game?: GameId; games?: GameId[] }): GameId | undefined {
  const ticked = [...new Set(content.games ?? [])];
  const ids = ticked.length ? ticked : content.game ? [content.game] : [];
  return content.game && ids.includes(content.game) ? content.game : ids[0];
}
