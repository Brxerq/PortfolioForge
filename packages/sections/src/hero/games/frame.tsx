'use client';
import { type ComponentType, useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import type { GameId } from '@portfolioforge/schema';
import { GAMES, type GameProps } from './registry';

type State = 'idle' | 'playing' | 'paused' | 'over';

/** True when the visitor asks for reduced motion or the owner set look.motion "none" (data-motion on <html>). */
function subscribeStill(on: () => void) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const watch = new MutationObserver(on);
  reduce.addEventListener('change', on);
  watch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] });
  return () => {
    reduce.removeEventListener('change', on);
    watch.disconnect();
  };
}
const readStill = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches ||
  document.documentElement.getAttribute('data-motion') === 'none';
// null on the server and in the first paint: the motion setting is not known until the page runs.
const useStill = () => useSyncExternalStore<boolean | null>(subscribeStill, readStill, () => null);

const bestKey = (id: GameId) => `pf-game-best-${id}`;
function readBest(id: GameId) {
  try {
    return Number(localStorage.getItem(bestKey(id))) || 0;
  } catch {
    return 0;
  }
}

/**
 * The frame around a hero game: name, how to play, score, best score, Play and Pause. The game module is
 * loaded on the first Play. A round pauses when the game leaves the screen or the tab is hidden. A game that
 * moves by itself does not run with reduced motion. The only stored data is the best score, in this browser.
 */
export function HeroGame({ id }: { id: GameId }) {
  const game = GAMES[id];
  const root = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const helpId = useId();
  const still = useStill();
  const [Game, setGame] = useState<ComponentType<GameProps> | null>(null);
  const [state, setState] = useState<State>('idle');
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const scoreRef = useRef(0);
  const [best, setBest] = useState(0);
  const [said, setSaid] = useState('');
  const stopped = still === true && game.realtime;
  // A game that moves shows Play only once the page knows motion is allowed.
  const ready = !stopped && (still === false || !game.realtime);

  useEffect(() => setBest(readBest(id)), [id]);

  // Off-screen or a hidden tab: pause, so nothing runs where nobody sees it.
  useEffect(() => {
    if (state !== 'playing') return;
    const el = root.current!;
    const pause = () => {
      setState('paused');
    };
    const io = new IntersectionObserver(([e]) => e && !e.isIntersecting && pause(), { threshold: 0.2 });
    io.observe(el);
    const hide = () => document.visibilityState === 'hidden' && pause();
    document.addEventListener('visibilitychange', hide);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', hide);
    };
  }, [state]);

  useEffect(() => {
    if (stopped && state === 'playing') setState('paused');
  }, [stopped, state]);

  useEffect(() => {
    if (state === 'paused') setSaid(`Paused. ${game.score} ${scoreRef.current}.`);
  }, [state, game.score]);

  const play = async () => {
    if (!Game) {
      const mod = await game.load();
      setGame(() => mod.default);
    }
    if (state === 'idle' || state === 'over') {
      onScore(0);
      setRound((r) => r + 1);
    }
    setSaid('');
    setState('playing');
  };

  const over = () => {
    const s = scoreRef.current;
    setState('over');
    const better = best === 0 || (game.score === 'Moves' ? s < best : s > best);
    if (better && s > 0) {
      setBest(s);
      try {
        localStorage.setItem(bestKey(id), String(s));
      } catch {
        // Private mode: the best score is not kept.
      }
    }
    setSaid(`Round over. ${game.score} ${s}.`);
  };
  const onScore = (s: number) => {
    scoreRef.current = s;
    setScore(s);
  };

  return (
    <div ref={root} className="pf-game" role="group" aria-labelledby={titleId} aria-describedby={helpId}>
      <div className="pf-game-bar">
        <span id={titleId} className="pf-game-title">
          {game.label}
        </span>
        <span className="pf-game-score">
          {game.score} {score}
          {best > 0 && <span className="pf-game-best"> · Best {best}</span>}
        </span>
        {ready &&
          (state === 'playing' ? (
            <button type="button" className="pf-button" onClick={() => setState('paused')}>
              Pause
            </button>
          ) : (
            <button type="button" className="pf-button" data-primary="" onClick={play}>
              {state === 'paused' ? 'Resume' : state === 'over' ? 'Play again' : 'Play'}
            </button>
          ))}
      </div>
      <div className="pf-game-stage">
        {Game && state !== 'idle' ? (
          <Game
            key={round}
            running={state === 'playing'}
            onScore={onScore}
            onOver={over}
            label={`${game.label}, play area`}
          />
        ) : (
          <div className="pf-game-poster" aria-hidden="true" />
        )}
      </div>
      <p id={helpId} className="pf-game-help">
        {stopped ? 'Motion is off, so this game does not run.' : game.help}
      </p>
      <p className="sr-only" aria-live="polite">
        {said}
      </p>
    </div>
  );
}
