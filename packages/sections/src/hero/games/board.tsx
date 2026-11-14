import type { BoardText } from './registry';

/**
 * The scoreboard over the top middle of the field: [name and score] [clock or round] [score and other side].
 * `low` marks a clock that is about to run out. `timer` names the middle as the time left: pass it only while the middle is a clock.
 */
export function Board({
  name,
  score,
  middle,
  otherScore,
  other,
  low,
  timer
}: BoardText & { name: string; low?: boolean; timer?: boolean }) {
  return (
    <p className="pf-game-board">
      <span className="pf-game-team">
        <span className="pf-game-name">{name}</span>
        {score !== undefined && <b>{score}</b>}
      </span>
      <span
        className="pf-game-clock"
        data-low={low ? '' : undefined}
        {...(timer ? { role: 'timer', 'aria-label': 'Time left' } : {})}
      >
        {middle}
      </span>
      <span className="pf-game-team">
        {otherScore !== undefined && <b>{otherScore}</b>}
        {other}
      </span>
    </p>
  );
}
