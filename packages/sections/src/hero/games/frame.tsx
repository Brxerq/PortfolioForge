'use client';
import {
  type ComponentType,
  type CSSProperties,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore
} from 'react';
import type { GameId } from '@portfolioforge/schema';
import type { GameStrings } from '@portfolioforge/themes';
import { fill } from '../../fill';
import { Board } from './board';
import { LOAD } from './loaders';
import { GAMES, gameText, type GameProps } from './registry';
import { play as sound, setSoundOn, soundOn, wake as wakeSound } from './sound';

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

// The poster puzzle counts swaps: neither the old breaker's points nor the old 3-swap puzzle's best compare.
const bestKey = (id: GameId) => `pf-game-best-${id}${id === 'blocks' ? '-loop' : ''}`;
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
export function HeroGame({ id, name, t }: { id: GameId; name: string; t: GameStrings }) {
  const game = GAMES[id];
  const text = gameText(t, id);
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
  const [result, setResult] = useState('');
  const [loud, setLoud] = useState(true);
  // Set when Pause or the end of a round came from the visitor's own play, not from an automatic pause.
  const handFocus = useRef(false);
  // False once the frame is gone, for example when the visitor picks another tab while a game module loads.
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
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
    // The last entry of a call is the current state.
    const io = new IntersectionObserver((entries) => entries[entries.length - 1]?.isIntersecting === false && pause(), {
      threshold: 0.2
    });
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
    if (state === 'paused') setSaid(fill(t.paused, { score: text.score, n: scoreRef.current }));
  }, [state, t.paused, text.score]);

  // Play and Pause swap places, so the pressed button goes away: keep the keyboard focus in the game. On Play the
  // field takes the focus. After Pause or the end of a round the visitor caused, Play takes it if the focus was in
  // the field or was lost; an automatic pause (off-screen, hidden tab) moves no focus.
  useEffect(() => {
    if (state === 'idle') return;
    const field = root.current?.querySelector('.pf-game-field');
    const active = document.activeElement;
    const lost = !active || active === document.body;
    if (state === 'playing') {
      if (lost)
        field
          ?.querySelector<HTMLElement>('[tabindex="0"], .pf-game-tile:not(:disabled)')
          ?.focus({ preventScroll: true });
      return;
    }
    if (!handFocus.current) return;
    handFocus.current = false;
    if (lost || field?.contains(active))
      field?.querySelector<HTMLElement>('.pf-game-start')?.focus({ preventScroll: true });
  }, [state, Game]);

  // True while the game module loads: a second press does not start a second load or round.
  const loading = useRef(false);
  const play = async () => {
    if (loading.current) return;
    wakeSound();
    if (!Game) {
      loading.current = true;
      let mod;
      try {
        mod = await LOAD[id]();
      } catch {
        // A chunk that fails to load (offline, a new deploy): say so, Play stays to try again.
        if (alive.current) {
          setResult(t.loadFailed);
          setSaid(t.loadFailed);
        }
        return;
      } finally {
        loading.current = false;
      }
      if (!alive.current) return;
      setGame(() => mod.default);
    }
    if (state === 'idle' || state === 'over') {
      onScore(0);
      setRound((r) => r + 1);
    }
    setSaid('');
    setResult('');
    setState('playing');
    sound('start');
  };

  const over = (line?: string) => {
    const s = scoreRef.current;
    handFocus.current = true;
    setResult(line ?? '');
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
    setSaid(fill(t.roundOver, { score: text.score, n: s }));
  };
  const onScore = (s: number) => {
    if (s !== scoreRef.current && s !== 0) sound('point');
    scoreRef.current = s;
    setScore(s);
  };

  const ownBoard = game.board && Game && state !== 'idle';
  return (
    // tabIndex -1: a click on the bar's text keeps the focus, and so the keys, in the game.
    <div ref={root} className="pf-game" role="group" aria-labelledby={titleId} aria-describedby={helpId} tabIndex={-1}>
      {/* The field: a wide strip with the scoreboard on top and Play in the middle, as on a pitch. */}
      <div
        className="pf-game-field"
        data-state={state}
        data-tall={game.tall && state !== 'idle' ? '' : undefined}
        data-phone={game.phone ? '' : undefined}
        style={game.phone ? ({ '--pf-game-phone': game.phone } as CSSProperties) : undefined}
      >
        {Game && state !== 'idle' ? (
          <Game
            key={round}
            running={state === 'playing'}
            onScore={onScore}
            onOver={over}
            label={fill(t.playArea, { game: text.label })}
            helpId={helpId}
            name={name}
            t={t}
          />
        ) : (
          <div className="pf-game-poster" data-art={game.poster ? '' : undefined} aria-hidden="true">
            {game.poster && <game.poster name={name} />}
          </div>
        )}
        {!ownBoard && (
          <Board name={name} timeLeft={t.timeLeft} {...(text.board ?? { middle: `${text.score} ${score}` })} />
        )}
        {ready && state !== 'playing' && (
          <div className="pf-game-cta">
            {result && <p className="pf-game-result">{result}</p>}
            <button type="button" className="pf-game-start" onClick={play}>
              {state === 'paused' ? t.resume : state === 'over' ? t.playAgain : t.play}
            </button>
          </div>
        )}
      </div>
      <div className="pf-game-bar">
        <span id={titleId} className="sr-only">
          {text.label}
        </span>
        {/* dir auto: a venue like "$ run / فردي" reads in its own first word's direction, not the page's. */}
        <span className="pf-game-venue" aria-hidden="true" dir="auto">
          {text.venue}
        </span>
        {stopped ? (
          <span id={helpId} className="pf-game-how">
            {t.still}
          </span>
        ) : (
          <span className="pf-game-how">
            <span id={helpId} className="sr-only">
              {text.help}
            </span>
            <span className="pf-game-keys" aria-hidden="true">
              {text.keys.map((k) => (
                <span key={k.label}>
                  {k.caps.map((c) => (
                    <kbd key={c}>{c}</kbd>
                  ))}{' '}
                  {k.label}
                </span>
              ))}
            </span>
            <span className="pf-game-touch" aria-hidden="true">
              {text.touch}
            </span>
          </span>
        )}
        <span className="pf-game-side">
          <span className="pf-game-rules">
            {text.rules}
            {best > 0 && fill(t.best, { n: best })}
          </span>
          {/* A game that does not run makes no sound. */}
          {!stopped && (
            <button
              type="button"
              className="pf-button pf-game-small"
              aria-pressed={loud}
              onClick={() => {
                setSoundOn(!loud);
                setLoud(!loud);
              }}
            >
              {t.sound}
            </button>
          )}
          {ready && state === 'playing' && (
            <button
              type="button"
              className="pf-button pf-game-small"
              onClick={() => {
                handFocus.current = true;
                setState('paused');
              }}
            >
              {t.pause}
            </button>
          )}
        </span>
      </div>
      <p className="sr-only" aria-live="polite">
        {said}
      </p>
    </div>
  );
}

/** One game, or 2 or more as tabs above the field (hero content `games`). The visitor's pick is not kept. */
export function HeroGames({ ids, first, name, t }: { ids: GameId[]; first: GameId; name: string; t: GameStrings }) {
  const [id, setId] = useState(first);
  return (
    <div className="pf-game-wrap">
      {ids.length > 1 && (
        <div className="pf-game-tabs" role="group" aria-label={t.pick}>
          {ids.map((g) => (
            <button key={g} type="button" className="pf-game-tab" aria-pressed={g === id} onClick={() => setId(g)}>
              {gameText(t, g).tab}
            </button>
          ))}
        </div>
      )}
      {/* The key starts a new frame for a new game, so no state of the last game is kept. */}
      <HeroGame key={id} id={id} name={name} t={t} />
    </div>
  );
}
