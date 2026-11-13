'use client';
import { type ComponentType, useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import type { GameId } from '@portfolioforge/schema';
import { GAMES, type GameProps } from './registry';
import { play as sound, setSoundOn, soundOn } from './sound';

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
export function HeroGame({ id, name }: { id: GameId; name: string }) {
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
  const [loud, setLoud] = useState(true);
  const stopped = still === true && game.realtime;
  // A game that moves shows Play only once the page knows motion is allowed.
  const ready = !stopped && (still === false || !game.realtime);

  useEffect(() => {
    setBest(readBest(id));
    setLoud(soundOn());
  }, [id]);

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

  // Play and Pause swap places, so the pressed button goes away: keep the keyboard focus in the game.
  useEffect(() => {
    if (state === 'idle' || document.activeElement !== document.body) return;
    const field = root.current?.querySelector('.pf-game-field');
    const next =
      state === 'playing'
        ? field?.querySelector<HTMLElement>('[tabindex="0"], .pf-game-tile:not(:disabled)')
        : field?.querySelector<HTMLElement>('.pf-game-start');
    next?.focus({ preventScroll: true });
  }, [state, Game]);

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
    sound('start');
  };

  const over = () => {
    const s = scoreRef.current;
    setState('over');
    sound('over');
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
    if (s !== scoreRef.current && s !== 0) sound('point');
    scoreRef.current = s;
    setScore(s);
  };

  return (
    <div ref={root} className="pf-game" role="group" aria-labelledby={titleId} aria-describedby={helpId}>
      {/* The field: a wide strip with the scoreboard on top and Play in the middle, as on a pitch. */}
      <div className="pf-game-field" data-state={state} data-tall={game.tall && state !== 'idle' ? '' : undefined}>
        {Game && state !== 'idle' ? (
          <Game
            key={round}
            running={state === 'playing'}
            onScore={onScore}
            onOver={over}
            label={`${game.label}, play area`}
            name={name}
          />
        ) : (
          <div className="pf-game-poster" aria-hidden="true" />
        )}
        {!(game.ownBoard && Game && state !== 'idle') && (
          <p className="pf-game-board">
            <span className="pf-game-name">{name}</span>
            <span>
              {game.score} {score}
            </span>
            {best > 0 && <span>Best {best}</span>}
          </p>
        )}
        {ready && state !== 'playing' && (
          <button type="button" className="pf-button pf-game-start" data-primary="" onClick={play}>
            {state === 'paused' ? 'Resume' : state === 'over' ? 'Play again' : 'Play'}
          </button>
        )}
        {/* A game that does not run makes no sound. */}
        {!stopped && (
          <button
            type="button"
            className="pf-button pf-game-sound"
            aria-pressed={loud}
            onClick={() => {
              setSoundOn(!loud);
              setLoud(!loud);
            }}
          >
            Sound
          </button>
        )}
      </div>
      <div className="pf-game-bar">
        <span id={titleId} className="pf-game-title">
          {game.label}
        </span>
        <span id={helpId} className="pf-game-help">
          {stopped ? 'Motion is off, so this game does not run.' : game.help}
        </span>
        {ready && state === 'playing' && (
          <button type="button" className="pf-button" onClick={() => setState('paused')}>
            Pause
          </button>
        )}
      </div>
      <p className="sr-only" aria-live="polite">
        {said}
      </p>
    </div>
  );
}
