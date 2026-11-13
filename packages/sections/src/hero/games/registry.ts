import type { ComponentType } from 'react';
import type { GameId } from '@portfolioforge/schema';

/** What the frame gives a game. The frame owns the score, the pause and the high score. */
export type GameProps = {
  /** False while paused, off-screen or in a hidden tab: stop the loop and ignore input. */
  running: boolean;
  /** The score so far; call on every change. */
  onScore: (score: number) => void;
  /** The round is over. */
  onOver: () => void;
  /** Accessible name of the play area. */
  label: string;
  /** The person's name (profile.name). It can change while the game runs: draw the latest value. */
  name: string;
};

export type GameEntry = {
  label: string;
  /** How to play: keys and touch. Shown under the game. */
  help: string;
  /** Moves by itself in real time. Such a game stays still with reduced motion or look.motion "none". */
  realtime: boolean;
  /** For the score: "Score" counts up; "Moves" counts down to a best (fewer is better). */
  score: 'Score' | 'Moves';
  /** Draws its own scoreboard in the field (two sides, a clock), so the frame hides its own while it plays. */
  ownBoard?: boolean;
  /** Plays on a field half as tall as it is wide (2:1) instead of the wide strip, like a pitch popped out. */
  tall?: boolean;
  load: () => Promise<{ default: ComponentType<GameProps> }>;
};

/**
 * The hero games (hero content `game`). Each module is loaded only when the visitor presses Play.
 * Every id in GAME_IDS (packages/schema) has one entry; `games.test.ts` checks it.
 */
export const GAMES: Record<GameId, GameEntry> = {
  sparks: {
    label: 'Spark catcher',
    help: 'Move the bucket with the arrow keys, or hold the ◀ and ▶ buttons. Catch the sparks. Three misses end the round.',
    realtime: true,
    score: 'Score',
    load: () => import('./sparks')
  },
  orbit: {
    label: 'Two rings',
    help: 'Press Space or the Switch button to jump between the inner and the outer ring. Miss the blocks.',
    realtime: true,
    score: 'Score',
    load: () => import('./orbit')
  },
  pairs: {
    label: 'Pixel pairs',
    help: 'Turn two tiles with Enter, Space or a tap. Find all eight pairs in as few moves as you can.',
    realtime: false,
    score: 'Moves',
    load: () => import('./pairs')
  },
  football: {
    label: 'Pixel football',
    help: 'Run with the arrow keys or A and D, jump with Up or W, kick with Space, chip with Down or S. On a phone, use the buttons. Score more goals than the computer before the clock runs out.',
    realtime: true,
    score: 'Score',
    ownBoard: true,
    tall: true,
    load: () => import('./football/game')
  },
  volleyball: {
    label: 'Beach volleyball',
    help: 'Run with the arrow keys or A and D, jump with Up or W, hit with Space (in a jump near the net it is a spike), set with Down or S, and dive with Down or S while running. On a phone, use the buttons. The first to 7 points wins.',
    realtime: true,
    score: 'Score',
    ownBoard: true,
    tall: true,
    load: () => import('./volleyball/game')
  },
  cricket: {
    label: 'Pixel cricket',
    help: 'Aim with A, W and D or the arrow keys (two together aim between), swing with Space as the ball reaches you, and hold S, Shift or Down while you swing to loft it. On a phone, use the buttons. Score the target before you lose 3 wickets or run out of balls.',
    realtime: true,
    score: 'Score',
    ownBoard: true,
    tall: true,
    load: () => import('./cricket/game')
  }
};
