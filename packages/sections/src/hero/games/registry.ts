import type { ComponentType } from 'react';
import type { GameId, ThemeId } from '@portfolioforge/schema';
import type { GameStrings } from '@portfolioforge/themes';
import { fill } from '../../fill';
import { MATCH as CRICKET } from './cricket/config';
import { MATCH as FOOTBALL, OPPONENT_NAME } from './football/config';
import { MATCH as VOLLEYBALL } from './volleyball/config';
import { ANVIL } from './anvil/rules';
import { CHASE } from './chase/config';
import { ChasePoster } from './chase/poster';
import { PLANE } from './fold/config';
import { FoldPoster } from './fold/poster';
import { RUN } from './runner/config';
import { RunnerPoster } from './runner/poster';
import { SnakePoster } from './snake/poster';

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
  /**
   * Id of the how-to-play text. A game that takes keys on one element (role="application", so a screen reader
   * passes the keys) points `aria-describedby` at it.
   */
  helpId?: string;
  /** The person's name (profile.name). It can change while the game runs: draw the latest value. */
  name: string;
  /** The game text in the site's language (site strings `game`). */
  t: GameStrings;
  /** From match settings, read at kickoff: the difficulty (0 easy, 1 normal, 2 hard) and the length (`match.kind`). */
  level?: 0 | 1 | 2;
  length?: number;
  /** The demo before Play: the computer plays, the visitor's input is ignored and nothing is reported. */
  demo?: boolean;
  /** The visitor's keys from match settings (`remap`): action to key code. */
  keys?: Record<string, string>;
};

/** The scoreboard over the field: [name, score] [middle] [other score, other side]. */
export type BoardText = { score?: string; middle: string; otherScore?: string; other?: string };

export type GameEntry = {
  /** The theme whose world the game belongs to. The builder lists the page's own theme's games first. */
  theme: ThemeId;
  /**
   * The keys as key caps in the bar under the field, on a mouse or trackpad: one list per name in the game's
   * `keys` text (site strings `game.games.<id>`).
   */
  keys: string[][];
  /** Moves by itself in real time. Such a game stays still with reduced motion or look.motion "none". */
  realtime: boolean;
  /** For the score: "Score" counts up; "Moves" counts down to a best (fewer is better). */
  score: 'Score' | 'Moves';
  /**
   * The game draws its own scoreboard while it plays (two sides, a clock); this is the board before Play.
   * Without it the frame draws the board: the name and the score.
   */
  board?: (t: GameStrings) => BoardText;
  /** The values for the marks in the game's `venue` and `rules` text, for example `{time}`. */
  marks?: Record<string, string | number>;
  /** Plays on a field half as tall as it is wide (2:1) instead of the wide strip, like a pitch popped out. */
  tall?: boolean;
  /**
   * Has the round touch buttons (`touch.tsx`). Play pops the game out over the page, with Close; the bar has
   * match settings (with the touch buttons' settings and Sound) and Full screen. Before Play, on a mouse and with
   * motion on, the game plays a demo while it is on screen.
   */
  pads?: boolean;
  /**
   * Match settings: the difficulty and the match's length, picked between matches (kept for the visit only).
   * `kind` says what the length counts: seconds, points to win or overs.
   */
  match?: { kind: 'time' | 'points' | 'overs'; value: number; min: number; max: number; step: number };
  /** Keys the visitor may change in match settings (kept in this browser): the action, its name, its default key and the arrow that always works too. */
  remap?: { action: string; name: (t: GameStrings) => string; key: string; arrow?: string }[];
  /**
   * The field's shape on a narrow game (a phone), as a CSS aspect ratio such as '4 / 3', instead of the wide strip.
   * The game then draws to the canvas's own size (canvas.ts `View`) and keeps its play below the scoreboard.
   */
  phone?: string;
  /**
   * The picture before Play: a small still of the game (an inline SVG in the page's colours), drawn without loading
   * the game. It gets the person's name (profile.name). Without one the field shows a plain grid of dots.
   */
  poster?: ComponentType<{ name: string }>;
};

/** "1:00" for 60 seconds. */
export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/**
 * The hero games (hero content `game`). Each module is loaded only when the visitor presses Play (`LOAD` in loaders.ts). Their text
 * (name, tab, how to play, the bar) is in the site strings, `game.games.<id>`, in each language.
 * Every id in GAME_IDS (packages/schema) has one entry; `games.test.ts` checks it.
 */
export const GAMES: Record<GameId, GameEntry> = {
  pairs: {
    theme: 'classic',
    keys: [['Tab'], ['Enter', 'Space']],
    realtime: false,
    score: 'Moves'
  },
  football: {
    theme: 'classic',
    keys: [['A', 'D'], ['W'], ['Space'], ['S']],
    realtime: true,
    score: 'Score',
    board: () => ({ score: '0', middle: clock(FOOTBALL.duration), otherScore: '0', other: OPPONENT_NAME }),
    marks: { time: clock(FOOTBALL.duration) },
    tall: true,
    pads: true,
    match: {
      kind: 'time',
      value: FOOTBALL.duration,
      min: FOOTBALL.minDuration,
      max: FOOTBALL.maxDuration,
      step: FOOTBALL.durationStep
    },
    remap: [
      { action: 'left', name: (t) => t.match.left, key: 'KeyA', arrow: 'ArrowLeft' },
      { action: 'right', name: (t) => t.match.right, key: 'KeyD', arrow: 'ArrowRight' },
      { action: 'jump', name: (t) => t.jump, key: 'KeyW', arrow: 'ArrowUp' },
      { action: 'kick', name: (t) => t.kick, key: 'Space' },
      { action: 'chip', name: (t) => t.chip, key: 'KeyS', arrow: 'ArrowDown' }
    ]
  },
  volleyball: {
    theme: 'classic',
    keys: [['A', 'D'], ['W'], ['Space'], ['S']],
    realtime: true,
    score: 'Score',
    board: (t) => ({
      score: '0',
      middle: fill(t.firstTo, { n: VOLLEYBALL.target }),
      otherScore: '0',
      other: OPPONENT_NAME
    }),
    marks: { n: VOLLEYBALL.target },
    tall: true,
    pads: true,
    match: {
      kind: 'points',
      value: VOLLEYBALL.target,
      min: VOLLEYBALL.minTarget,
      max: VOLLEYBALL.maxTarget,
      step: VOLLEYBALL.targetStep
    }
  },
  cricket: {
    theme: 'classic',
    keys: [['A', 'W', 'D'], ['Space'], ['S']],
    realtime: true,
    score: 'Score',
    board: (t) => ({
      score: '0/0',
      middle: fill(t.balls, { n: CRICKET.overs * CRICKET.perOver }),
      other: OPPONENT_NAME
    }),
    marks: { opponent: OPPONENT_NAME, overs: CRICKET.overs, wickets: CRICKET.wickets },
    tall: true,
    pads: true,
    match: { kind: 'overs', value: CRICKET.overs, min: CRICKET.minOvers, max: CRICKET.maxOvers, step: 1 }
  },
  runner: {
    phone: '4 / 3',
    theme: 'terminal',
    keys: [['↑', 'Space'], ['↓']],
    realtime: true,
    score: 'Score',
    marks: { lives: RUN.lives },
    poster: RunnerPoster
  },
  fold: {
    phone: '4 / 3',
    tall: true,
    theme: 'paper',
    keys: [['↑', 'Space']],
    realtime: true,
    score: 'Score',
    marks: { lives: PLANE.lives },
    poster: FoldPoster
  },
  anvil: {
    phone: '4 / 3',
    theme: 'forge',
    keys: [['Space']],
    realtime: true,
    score: 'Score',
    marks: { lives: ANVIL.lives }
  },
  snake: {
    phone: '4 / 3',
    theme: 'terminal',
    keys: [['↑', '←', '↓', '→']],
    realtime: true,
    score: 'Score',
    poster: SnakePoster
  },
  chase: {
    phone: '4 / 3',
    theme: 'studio',
    keys: [['↑', '←', '↓', '→']],
    realtime: true,
    score: 'Score',
    marks: { lives: CHASE.lives },
    poster: ChasePoster
  }
};

/** A game's text in the site's language, with its marks filled in. */
export function gameText(t: GameStrings, id: GameId) {
  const game = GAMES[id];
  const own = t.games[id];
  const marks = game.marks ?? {};
  return {
    label: own.label,
    /** The name on its tab, when the hero shows 2 or more games. */
    tab: own.tab,
    /** How to play: keys and touch, in words. Read out by screen readers. */
    help: own.help,
    keys: game.keys.map((caps, i) => ({ caps, label: own.keys[i] ?? '' })),
    /** One short line in the bar instead of the key caps, on a touch screen. */
    touch: own.touch,
    /** The left of the bar: the place and the mode, for example "Pixel Arena / 1v1". Hidden on a narrow game. */
    venue: fill(own.venue, marks),
    /** The right of the bar: the fixed rules of a match, for example "Normal · 1:00". */
    rules: fill(own.rules, marks),
    /** The word before the score. */
    score: game.score === 'Moves' ? t.moves : t.score,
    board: game.board?.(t)
  };
}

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
