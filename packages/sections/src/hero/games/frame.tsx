'use client';
import {
  type ComponentType,
  type CSSProperties,
  type KeyboardEvent,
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

/** The visitor's touch buttons (`touch.tsx`), kept in this browser for every game: size and opacity in %, raise in px. */
type Pads = { size: number; opacity: number; raise: number };
const PADS_KEY = 'pf-game-buttons';
const PADS: Pads = { size: 100, opacity: 100, raise: 0 };
const SLIDERS = [
  ['size', 'buttonSize', 70, 150, '%'],
  ['opacity', 'buttonOpacity', 20, 100, '%'],
  ['raise', 'raiseButtons', 0, 120, 'px']
] as const;
let padsCache: [string | null, Pads] = [null, PADS];
const padsWatch = new Set<() => void>();
function readPads(): Pads {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(PADS_KEY);
  } catch {
    // Storage blocked: the defaults.
  }
  if (raw !== padsCache[0]) {
    let saved: Partial<Pads> = {};
    try {
      saved = JSON.parse(raw ?? '{}') as Partial<Pads>;
    } catch {
      // A bad value: the defaults.
    }
    const pick = (k: keyof Pads, min: number, max: number) =>
      typeof saved[k] === 'number' ? Math.min(max, Math.max(min, saved[k])) : PADS[k];
    padsCache = [raw, { size: pick('size', 70, 150), opacity: pick('opacity', 20, 100), raise: pick('raise', 0, 120) }];
  }
  return padsCache[1];
}
function savePads(pads: Pads) {
  try {
    localStorage.setItem(PADS_KEY, JSON.stringify(pads));
  } catch {
    // Storage blocked: not kept.
  }
  padsWatch.forEach((fn) => fn());
}
const usePads = () =>
  useSyncExternalStore(
    (fn) => {
      padsWatch.add(fn);
      return () => padsWatch.delete(fn);
    },
    readPads,
    () => PADS
  );

/** Keeps Tab inside `box`: from the last control it goes to the first, and back. */
function trapTab(e: KeyboardEvent<HTMLElement>, box: HTMLElement) {
  if (e.key !== 'Tab') return;
  const items = [
    ...box.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), [tabindex="0"]')
  ].filter((el) => el.getClientRects().length > 0);
  const first = items[0];
  const last = items[items.length - 1];
  if (!first || !last) return;
  if (e.shiftKey ? document.activeElement === first : document.activeElement === last) {
    e.preventDefault();
    (e.shiftKey ? last : first).focus();
  }
}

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
 * moves by itself does not run with reduced motion. The only stored data is the best score and the touch buttons'
 * size, opacity and height, in this browser.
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
  const pads = usePads();
  const [sheet, setSheet] = useState(false);
  const sheetId = useId();
  const sheetButton = useRef<HTMLButtonElement>(null);
  // Full screen: the Fullscreen API on the game, or where it is missing (iPhone Safari) the game laid over the page.
  const [full, setFull] = useState(false);
  const laidOver = useRef(false);
  const fullButton = useRef<HTMLButtonElement>(null);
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

  // Leaving full screen by the browser's own way (Esc) comes back here too; then the focus goes to Full screen.
  useEffect(() => {
    let was = false;
    const sync = () => {
      const on = document.fullscreenElement === root.current || laidOver.current;
      setFull(on);
      // Only this game leaving full screen moves the focus, not a video elsewhere on the page.
      if (was && !on) fullButton.current?.focus({ preventScroll: true });
      was = on;
    };
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);
  // The laid-over game: <html> knows, so the page behind does not scroll and nothing above the game traps it.
  useEffect(() => {
    if (!full || !laidOver.current) return;
    const html = document.documentElement;
    html.setAttribute('data-game-full', '');
    return () => html.removeAttribute('data-game-full');
  }, [full]);
  const toggleFull = async () => {
    const el = root.current!;
    if (full) {
      laidOver.current = false;
      if (document.fullscreenElement) await document.exitFullscreen().catch(() => {});
      setFull(false);
    } else if (document.fullscreenEnabled && el.requestFullscreen) {
      try {
        await el.requestFullscreen({ navigationUI: 'hide' });
        // Sideways where the browser allows it; most refuse, and that is fine.
        // Older browsers have no screen.orientation: then the game stays in real full screen, upright.
        const turn = screen.orientation as (ScreenOrientation & { lock?: (o: string) => Promise<void> }) | undefined;
        await turn?.lock?.('landscape').catch(() => {});
      } catch {
        laidOver.current = true;
        setFull(true);
      }
    } else {
      laidOver.current = true;
      setFull(true);
    }
    fullButton.current?.focus({ preventScroll: true });
  };
  // The first slider takes the focus when the settings open.
  useEffect(() => {
    if (sheet) root.current?.querySelector<HTMLElement>('.pf-game-sheet input')?.focus({ preventScroll: true });
  }, [sheet]);
  const openSheet = (open: boolean) => {
    // The settings cover the field: a round in play pauses first.
    if (open && state === 'playing') setState('paused');
    setSheet(open);
    if (!open) requestAnimationFrame(() => sheetButton.current?.focus({ preventScroll: true }));
  };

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
    <div
      ref={root}
      className="pf-game"
      role="group"
      aria-labelledby={titleId}
      aria-describedby={helpId}
      tabIndex={-1}
      data-full={full ? '' : undefined}
      data-pads={game.pads ? '' : undefined}
      style={
        game.pads
          ? ({
              '--pf-pad-scale': pads.size / 100,
              '--pf-pad-opacity': pads.opacity / 100,
              '--pf-pad-raise': `${pads.raise / 16}rem`
            } as CSSProperties)
          : undefined
      }
      // Full screen keeps Tab inside the game; Esc leaves the laid-over game (the browser's own full screen has Esc).
      onKeyDown={(e) => {
        if (!full) return;
        if (e.key === 'Escape' && laidOver.current && !sheet) void toggleFull();
        else trapTab(e, e.currentTarget);
      }}
    >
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
          {game.pads && !stopped && (
            <>
              {/* Touch screens only (CSS): the buttons' size, opacity and height. */}
              <button
                ref={sheetButton}
                type="button"
                className="pf-button pf-game-small pf-game-touch-only"
                aria-haspopup="dialog"
                aria-expanded={sheet}
                onClick={() => openSheet(true)}
              >
                {t.buttons}
              </button>
              <button
                ref={fullButton}
                type="button"
                className="pf-button pf-game-small"
                aria-pressed={full}
                onClick={() => void toggleFull()}
              >
                {full ? t.leaveFullScreen : t.fullScreen}
              </button>
            </>
          )}
        </span>
      </div>
      {sheet && (
        <div
          className="pf-game-sheet"
          role="dialog"
          aria-modal="true"
          aria-labelledby={sheetId}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === 'Escape') openSheet(false);
            else trapTab(e, e.currentTarget);
          }}
        >
          <p id={sheetId} className="pf-game-sheet-title">
            {t.buttonsTitle}
          </p>
          {SLIDERS.map(([key, word, min, max, unit]) => (
            <label key={key} className="pf-game-slider">
              <span>{t[word]}</span>
              <input
                type="range"
                min={min}
                max={max}
                step={10}
                value={pads[key]}
                onChange={(e) => savePads({ ...pads, [key]: Number(e.target.value) })}
              />
              <output>{pads[key] + unit}</output>
            </label>
          ))}
          <span className="pf-game-sheet-actions">
            <button type="button" className="pf-button pf-game-small" onClick={() => savePads(PADS)}>
              {t.resetButtons}
            </button>
            <button type="button" className="pf-button pf-game-small" onClick={() => openSheet(false)}>
              {t.done}
            </button>
          </span>
        </div>
      )}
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
