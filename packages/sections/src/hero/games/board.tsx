import type { BoardText } from './registry';

/**
 * The scoreboard over the top middle of the field: [name and score] [clock or round] [score and other side].
 * `low` marks a clock that is about to run out. `timer` names the middle as the time left (`timeLeft`, in the site's language): pass it only while the middle is a clock.
 */
export function Board({
  name,
  score,
  middle,
  otherScore,
  other,
  low,
  golden,
  timer,
  timeLeft
}: BoardText & { name: string; low?: boolean; golden?: boolean; timer?: boolean; timeLeft: string }) {
  return (
    <p className="pf-game-board">
      <span className="pf-game-team">
        <span className="pf-game-name">{name}</span>
        {/* A new key on each change replays the score's pop (games.css). */}
        {score !== undefined && <b key={score}>{score}</b>}
      </span>
      <span
        className="pf-game-clock"
        data-low={low ? '' : undefined}
        data-golden={golden ? '' : undefined}
        {...(timer ? { role: 'timer', 'aria-label': timeLeft } : {})}
      >
        {middle}
      </span>
      <span className="pf-game-team">
        {otherScore !== undefined && <b key={otherScore}>{otherScore}</b>}
        {other}
      </span>
    </p>
  );
}
