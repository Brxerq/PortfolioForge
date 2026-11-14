import type { ComponentType } from 'react';
import type { GameId } from '@portfolioforge/schema';
import { MATCH as CRICKET } from './cricket/config';
import { MATCH as FOOTBALL, OPPONENT_NAME } from './football/config';
import { MATCH as VOLLEYBALL } from './volleyball/config';

/** What the frame gives a game. The frame owns the score, the pause and the high score. */
export type GameProps = {
  /** False while paused, off-screen or in a hidden tab: stop the loop and ignore input. */
  running: boolean;
  /** The score so far; call on every change. */
  onScore: (score: number) => void;
  /** The round is over. `result` is one short line shown above "Play again", for example "Hassaan wins 3–1". */
  onOver: (result?: string) => void;
  /** Accessible name of the play area. */
  label: string;
  /** The person's name (profile.name). It can change while the game runs: draw the latest value. */
  name: string;
};

/** The scoreboard over the field: [name, score] [middle] [other score, other side]. */
export type BoardText = { score?: string; middle: string; otherScore?: string; other?: string };

export type GameEntry = {
  label: string;
  /** The name on its tab, when the hero shows 2 or more games. */
  tab: string;
  /** How to play: keys and touch, in words. Read out by screen readers. */
  help: string;
  /** The keys as key caps in the bar under the field, on a mouse or trackpad. */
  keys: { caps: string[]; label: string }[];
  /** One short line in the bar instead of the key caps, on a touch screen. */
  touch: string;
  /** The left of the bar: the place and the mode, for example "Pixel Arena / 1v1". Hidden on a narrow game. */
  venue: string;
  /** The right of the bar: the fixed rules of a match, for example "Normal · 1:00". */
  rules: string;
  /** Moves by itself in real time. Such a game stays still with reduced motion or look.motion "none". */
  realtime: boolean;
  /** For the score: "Score" counts up; "Moves" counts down to a best (fewer is better). */
  score: 'Score' | 'Moves';
  /**
   * The game draws its own scoreboard while it plays (two sides, a clock); this is the board before Play.
   * Without it the frame draws the board: the name and the score.
   */
  board?: BoardText;
  /** Plays on a field half as tall as it is wide (2:1) instead of the wide strip, like a pitch popped out. */
  tall?: boolean;
  load: () => Promise<{ default: ComponentType<GameProps> }>;
};

/** "1:00" for 60 seconds. */
export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/**
 * The hero games (hero content `game`). Each module is loaded only when the visitor presses Play.
 * Every id in GAME_IDS (packages/schema) has one entry; `games.test.ts` checks it.
 */
export const GAMES: Record<GameId, GameEntry> = {
  pairs: {
    label: 'Pixel pairs',
    tab: 'Pairs',
    help: 'Turn two tiles with Enter, Space or a tap. Find all eight pairs in as few moves as you can.',
    keys: [
      { caps: ['Tab'], label: 'Next tile' },
      { caps: ['Enter', 'Space'], label: 'Turn' }
    ],
    touch: 'Tap two tiles to turn them',
    venue: 'Memory / Solo',
    rules: '8 pairs',
    realtime: false,
    score: 'Moves',
    load: () => import('./pairs')
  },
  football: {
    label: 'Pixel football',
    tab: 'Football',
    help: 'Run with the arrow keys or A and D, jump with Up or W, kick with Space, chip with Down or S. On a phone, use the buttons. Score more goals than the computer before the clock runs out.',
    keys: [
      { caps: ['A', 'D'], label: 'Move' },
      { caps: ['W'], label: 'Jump' },
      { caps: ['Space'], label: 'Kick' },
      { caps: ['S'], label: 'Chip' }
    ],
    touch: 'Hold ◀ ▶ to run, tap Jump, Chip or Kick',
    venue: 'Pixel Arena / 1v1',
    rules: `Normal · ${clock(FOOTBALL.duration)}`,
    realtime: true,
    score: 'Score',
    board: { score: '0', middle: clock(FOOTBALL.duration), otherScore: '0', other: OPPONENT_NAME },
    tall: true,
    load: () => import('./football/game')
  },
  volleyball: {
    label: 'Beach volleyball',
    tab: 'Volleyball',
    help: 'Run with the arrow keys or A and D, jump with Up or W, hit with Space (in a jump near the net it is a spike), set with Down or S, and dive with Down or S while running. On a phone, use the buttons. The first to 7 points wins.',
    keys: [
      { caps: ['A', 'D'], label: 'Move' },
      { caps: ['W'], label: 'Jump' },
      { caps: ['Space'], label: 'Hit' },
      { caps: ['S'], label: 'Set' }
    ],
    touch: 'Hold ◀ ▶ to run, tap Jump, Dive, Set or Hit',
    venue: 'Pixel Beach / 1v1',
    rules: `First to ${VOLLEYBALL.target}`,
    realtime: true,
    score: 'Score',
    board: { score: '0', middle: `First to ${VOLLEYBALL.target}`, otherScore: '0', other: OPPONENT_NAME },
    tall: true,
    load: () => import('./volleyball/game')
  },
  cricket: {
    label: 'Pixel cricket',
    tab: 'Cricket',
    help: 'Aim with A, W and D or the arrow keys (two together aim between), swing with Space as the ball reaches you, and hold S, Shift or Down while you swing to loft it. On a phone, use the buttons. Score the target before you lose 3 wickets or run out of balls.',
    keys: [
      { caps: ['A', 'W', 'D'], label: 'Aim' },
      { caps: ['Space'], label: 'Swing' },
      { caps: ['S'], label: 'Loft' }
    ],
    touch: 'Tap ◀ ▶ to aim, tap Swing or Loft',
    venue: `${OPPONENT_NAME} bowls / ${CRICKET.overs} overs`,
    rules: `${CRICKET.wickets} wickets`,
    realtime: true,
    score: 'Score',
    board: { score: '0/0', middle: `${CRICKET.overs * CRICKET.perOver} balls`, other: OPPONENT_NAME },
    tall: true,
    load: () => import('./cricket/game')
  }
};

/**
 * The games a hero shows: `games` when it has any (2 or more show as tabs), else `game` alone. The first one shown
 * is `game` when it is in the list, else the first in `games`. Null: no game.
 */
export function heroGames(content: { game?: GameId; games?: GameId[] }): { ids: GameId[]; first: GameId } | null {
  const ticked = [...new Set(content.games ?? [])];
  const ids = ticked.length ? ticked : content.game ? [content.game] : [];
  if (!ids.length) return null;
  return { ids, first: content.game && ids.includes(content.game) ? content.game : ids[0]! };
}
