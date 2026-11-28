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
import { clock, GAMES, gameText, type GameEntry, type GameProps } from './registry';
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

/** True on a touch screen: no demo there, it takes too much of a phone's main thread. */
function subscribeCoarse(on: () => void) {
  const q = matchMedia('(pointer: coarse)');
  q.addEventListener('change', on);
  return () => q.removeEventListener('change', on);
}
const useCoarse = () =>
  useSyncExternalStore(
    subscribeCoarse,
    () => matchMedia('(pointer: coarse)').matches,
    () => true
  );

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

type Remap = NonNullable<GameEntry['remap']>;
const ARROW_CAPS: Record<string, string> = { ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→' };
/** "A" for KeyA, "1" for Digit1, "↑" for ArrowUp. */
export const keyCap = (code: string) => ARROW_CAPS[code] ?? code.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num ');
// Keys that keep their own job: they never become a game key.
const RESERVED = ['Escape', 'Tab', 'Enter', 'Digit1', 'Digit2', 'Digit3', 'KeyQ', 'KeyE'];
/** The visitor's own keys for a game with `remap` (match settings, Keys), kept in this browser for that game. */
const keysKey = (id: GameId) => `pf-game-keys-${id}`;
const keysCache = new Map<GameId, [string | null, Record<string, string>]>();
const keysWatch = new Set<() => void>();
const defaultKeys = (remap: Remap) => Object.fromEntries(remap.map((r) => [r.action, r.key]));
export function readKeys(id: GameId, remap: Remap) {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(keysKey(id));
  } catch {
    // Storage blocked: the default keys.
  }
  const cached = keysCache.get(id);
  if (cached && cached[0] === raw) return cached[1];
  let keys = defaultKeys(remap);
  try {
    const saved = JSON.parse(raw ?? 'null') as unknown;
    if (saved && typeof saved === 'object') {
      const next = { ...keys, ...(saved as Record<string, unknown>) };
      const codes = remap.map((r) => next[r.action]);
      const arrows = remap.map((r) => r.arrow);
      const ok =
        codes.every((c) => typeof c === 'string' && c !== '' && !RESERVED.includes(c) && !arrows.includes(c)) &&
        new Set(codes).size === codes.length;
      if (ok) keys = next as Record<string, string>;
    }
  } catch {
    // A bad value: the default keys.
  }
  keysCache.set(id, [raw, keys]);
  return keys;
}
function saveKeys(id: GameId, keys: Record<string, string> | null) {
  try {
    if (keys) localStorage.setItem(keysKey(id), JSON.stringify(keys));
    else localStorage.removeItem(keysKey(id));
  } catch {
    // Storage blocked: the keys last this visit only.
  }
  keysWatch.forEach((fn) => fn());
}
const NO_KEYS: Record<string, string> = {};
const useKeys = (id: GameId, remap: Remap | undefined) =>
  useSyncExternalStore(
    (fn) => {
      keysWatch.add(fn);
      return () => keysWatch.delete(fn);
    },
    () => (remap ? readKeys(id, remap) : NO_KEYS),
    () => (remap ? defaultKeys(remap) : NO_KEYS)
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

const ICON = {
  'aria-hidden': true,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2
} as const;
const GEAR = (
  <svg {...ICON}>
    <path d="M12.2 2h-.4a2 2 0 0 0-2 2v.2a2 2 0 0 1-1 1.7l-.4.3a2 2 0 0 1-2 0l-.2-.1a2 2 0 0 0-2.7.7l-.2.4a2 2 0 0 0 .7 2.7l.2.1a2 2 0 0 1 1 1.7v.5a2 2 0 0 1-1 1.7l-.2.1a2 2 0 0 0-.7 2.7l.2.4a2 2 0 0 0 2.7.7l.2-.1a2 2 0 0 1 2 0l.4.3a2 2 0 0 1 1 1.7v.2a2 2 0 0 0 2 2h.4a2 2 0 0 0 2-2v-.2a2 2 0 0 1 1-1.7l.4-.3a2 2 0 0 1 2 0l.2.1a2 2 0 0 0 2.7-.7l.2-.4a2 2 0 0 0-.7-2.7l-.2-.1a2 2 0 0 1-1-1.7v-.5a2 2 0 0 1 1-1.7l.2-.1a2 2 0 0 0 .7-2.7l-.2-.4a2 2 0 0 0-2.7-.7l-.2.1a2 2 0 0 1-2 0l-.4-.3a2 2 0 0 1-1-1.7V4a2 2 0 0 0-2-2z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);
const MAXIMIZE = (
  <svg {...ICON}>
    <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
  </svg>
);
const MINIMIZE = (
  <svg {...ICON}>
    <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
  </svg>
);

/**
 * The frame around a hero game: name, how to play, score, best score, Play and Pause. The game module is
 * loaded on the first Play. A round pauses when the game leaves the screen or the tab is hidden. A game that
 * moves by itself does not run with reduced motion. The only stored data is the best score, the touch buttons'
 * size, opacity and height, and a game's own keys, in this browser.
 *
 * A game with touch buttons (`pads`) plays as in its own app: Play pops it out over the page (Close, Esc or a
 * press outside puts it back, and the round pauses); the bar has match settings (difficulty, length, Sound, the
 * touch buttons and the keys) and Full screen; before Play, on a mouse with motion on, it plays a demo while it is
 * on screen, so its module loads then.
 */
export function HeroGame({ id, name, t }: { id: GameId; name: string; t: GameStrings }) {
  const game = GAMES[id];
  const text = gameText(t, id);
  const m = t.match;
  const root = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const helpId = useId();
  const panelId = useId();
  const still = useStill();
  const coarse = useCoarse();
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
  const keys = useKeys(id, game.remap);
  const match = game.match;
  const [level, setLevel] = useState<0 | 1 | 2>(1);
  const [length, setLength] = useState(match?.value ?? 0);
  // Match settings: a dialog over the game, and the key button that waits for the visitor's next key.
  const [panel, setPanel] = useState(false);
  const gearButton = useRef<HTMLButtonElement>(null);
  const [listen, setListen] = useState<string | null>(null);
  const [note, setNote] = useState('');
  // Popped out over the page (pads games, from Play until Close). The slot keeps its height, so the page stays still.
  const [popped, setPopped] = useState(false);
  const [slot, setSlot] = useState<number | undefined>();
  // The browser's own full screen, from the button in the bar while popped out.
  const [full, setFull] = useState(false);
  const [seen, setSeen] = useState(false);
  const [shown, setShown] = useState(true);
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
  // The settings stay as they are from kickoff to the end of the match.
  const locked = state === 'playing' || state === 'paused';
  const demo = !!game.pads && state === 'idle' && seen && shown && still === false && !coarse;
  const unit = match?.kind;
  const lengthText = (n: number) =>
    unit === 'time' ? clock(n) : unit === 'points' ? fill(t.firstTo, { n }) : fill(n === 1 ? m.over : m.oversN, { n });
  const lengthName = (n: number) => (unit === 'time' ? fill(m.seconds, { n }) : lengthText(n));

  useEffect(() => {
    setBest(readBest(id));
    setLoud(soundOn());
  }, [id]);

  // On screen and in a shown tab: the demo runs, and a round in play keeps going.
  useEffect(() => {
    const el = root.current!;
    // The last entry of a call is the current state.
    const io = new IntersectionObserver((entries) => setSeen(entries[entries.length - 1]?.isIntersecting === true), {
      threshold: 0.2
    });
    io.observe(el);
    const show = () => setShown(document.visibilityState !== 'hidden');
    show();
    document.addEventListener('visibilitychange', show);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', show);
    };
  }, []);
  // Off-screen or a hidden tab: pause, so nothing runs where nobody sees it. A popped-out game is always on screen.
  useEffect(() => {
    if (state === 'playing' && ((!seen && !popped) || !shown)) setState('paused');
  }, [state, seen, shown, popped]);

  // Pads games, as in their app: a round pauses when the window loses the focus, or the focus leaves the game.
  useEffect(() => {
    if (!game.pads || state !== 'playing') return;
    const el = root.current!;
    const pause = () => setState('paused');
    const out = () =>
      requestAnimationFrame(() => {
        const now = document.activeElement;
        if (now && now !== document.body && !el.contains(now)) pause();
      });
    addEventListener('blur', pause);
    el.addEventListener('focusout', out);
    return () => {
      removeEventListener('blur', pause);
      el.removeEventListener('focusout', out);
    };
  }, [game.pads, state]);

  useEffect(() => {
    if (stopped && state === 'playing') setState('paused');
  }, [stopped, state]);

  // True while the game module loads: a second press does not start a second load or round.
  const loading = useRef(false);
  const load = async () => {
    if (Game) return Game;
    if (loading.current) return null;
    loading.current = true;
    try {
      const mod = await LOAD[id]();
      if (!alive.current) return null;
      setGame(() => mod.default);
      return mod.default;
    } catch {
      // A chunk that fails to load (offline, a new deploy): say so, Play stays to try again.
      if (alive.current) {
        setResult(t.loadFailed);
        setSaid(t.loadFailed);
      }
      return null;
    } finally {
      loading.current = false;
    }
  };
  // The demo needs the game module: it loads once the game is on screen.
  useEffect(() => {
    if (demo && !Game) void load();
  }, [demo, Game]);

  // The browser's own full screen: leaving it by Esc comes back here too.
  useEffect(() => {
    const sync = () => setFull(!!document.fullscreenElement && document.fullscreenElement === root.current);
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);
  const toggleFull = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else {
        await root.current!.requestFullscreen({ navigationUI: 'hide' });
        // Sideways where the browser allows it; most refuse, and that is fine.
        // Older browsers have no screen.orientation: then the game stays in real full screen, upright.
        const turn = screen.orientation as (ScreenOrientation & { lock?: (o: string) => Promise<void> }) | undefined;
        await turn?.lock?.('landscape').catch(() => {});
      }
    } catch {
      // Refused: the popped-out game stays as it is.
    }
  };
  const pop = (on: boolean) => {
    if (on && !popped) setSlot(root.current?.offsetHeight);
    if (!on) setSlot(undefined);
    setPopped(on);
  };
  // Close: the round pauses and the game goes back in the page, with the focus on Play (Resume).
  const close = () => {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    setPanel(false);
    setListen(null);
    handFocus.current = true;
    setState((s) => (s === 'playing' ? 'paused' : s));
    pop(false);
  };
  // Popped out: <html> knows, so the page behind does not scroll and nothing above the game traps it. A press
  // outside the game puts it back in the page.
  useEffect(() => {
    if (!popped) return;
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node | null)) close();
    };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [popped]);
  // The settings, opened before Play, cover the page too: the same holds while they are open.
  useEffect(() => {
    if (!popped && !panel) return;
    const html = document.documentElement;
    html.setAttribute('data-game-full', '');
    return () => html.removeAttribute('data-game-full');
  }, [popped, panel]);

  // The difficulty and the length, picked between matches.
  const pick = (l: number, n: number) => {
    const next = Math.max(match!.min, Math.min(match!.max, n));
    setLevel(l as 0 | 1 | 2);
    setLength(next);
    return next;
  };
  // Keys 1 to 3, Q and E change the settings between matches, with the focus or the mouse on the game.
  useEffect(() => {
    if (!match || locked || listen || stopped) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      const el = root.current;
      const typing = (e.target as Element | null)?.closest?.('input, textarea, select, [contenteditable]');
      if (!el || e.ctrlKey || e.metaKey || e.altKey || typing) return;
      if (!el.contains(document.activeElement) && !el.matches(':hover')) return;
      const l = ['Digit1', 'Digit2', 'Digit3'].indexOf(e.code);
      let next: number;
      if (l >= 0) next = pick(l, length);
      else if (e.code === 'KeyQ') next = pick(level, length - match.step);
      else if (e.code === 'KeyE') next = pick(level, length + match.step);
      else return;
      e.preventDefault();
      setSaid(fill(m.picked, { level: m.levels[l >= 0 ? l : level] ?? '', length: lengthName(next) }));
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });
  // While a key button listens, the next key press becomes that action's key; a key in use swaps over.
  useEffect(() => {
    if (!listen || !game.remap) return;
    const remap = game.remap;
    const onKey = (e: globalThis.KeyboardEvent) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (e.code === 'Escape') {
        setListen(null);
        setNote('');
        return;
      }
      if (!e.code || RESERVED.includes(e.code) || remap.some((r) => r.arrow === e.code)) {
        setNote(fill(m.taken, { key: keyCap(e.code || e.key) }));
        return;
      }
      const next = { ...keys, [listen]: e.code };
      const clash = remap.find((r) => r.action !== listen && keys[r.action] === e.code);
      if (clash) next[clash.action] = keys[listen]!;
      saveKeys(id, next);
      setListen(null);
      setNote('');
    };
    addEventListener('keydown', onKey, true);
    return () => removeEventListener('keydown', onKey, true);
  }, [listen, keys, game.remap, id, m.taken]);

  // The picked level takes the focus when the settings open.
  useEffect(() => {
    if (panel)
      root.current?.querySelector<HTMLElement>('.pf-game-panel [aria-pressed="true"]')?.focus({ preventScroll: true });
  }, [panel]);
  const openPanel = (open: boolean) => {
    setPanel(open);
    setListen(null);
    setNote('');
    if (!open) requestAnimationFrame(() => gearButton.current?.focus({ preventScroll: true }));
  };

  useEffect(() => {
    if (state === 'paused') setSaid(fill(t.paused, { score: text.score, n: scoreRef.current }));
  }, [state, t.paused, text.score]);

  // Play and Pause swap places, so the pressed button goes away: keep the keyboard focus in the game. On Play the
  // field takes the focus. After Pause, Close or the end of a round the visitor caused, Play takes it if the focus
  // was in the field or was lost; an automatic pause (off-screen, hidden tab) moves no focus.
  useEffect(() => {
    if (state === 'idle') return;
    const el = root.current;
    const field = el?.querySelector('.pf-game-field');
    const active = document.activeElement;
    const lost = !active || active === document.body || !el?.contains(active);
    if (state === 'playing') {
      if (lost)
        field
          ?.querySelector<HTMLElement>('[tabindex="0"], .pf-game-tile:not(:disabled)')
          ?.focus({ preventScroll: true });
      return;
    }
    if (!handFocus.current) return;
    handFocus.current = false;
    if (lost || field?.contains(active) || !popped)
      field?.querySelector<HTMLElement>('.pf-game-start')?.focus({ preventScroll: true });
  }, [state, Game, popped]);

  const play = async () => {
    wakeSound();
    if (!(await load()) || !alive.current) return;
    if (state === 'idle' || state === 'over') {
      onScore(0);
      setRound((r) => r + 1);
    }
    setSaid('');
    setResult('');
    setPanel(false);
    if (game.pads) pop(true);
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
    // The pads games play their own hit and point tones, as in the app.
    if (s !== scoreRef.current && s !== 0 && !game.pads) sound('point');
    scoreRef.current = s;
    setScore(s);
  };

  const showDemo = demo && !!Game;
  const ownBoard = game.board && Game && (state !== 'idle' || showDemo);
  // With own keys (football), the key caps in the bar follow them: the first two actions (move) share one group.
  const remap = game.remap;
  const caps = remap
    ? [remap.slice(0, 2).map((r) => keyCap(keys[r.action]!)), ...remap.slice(2).map((r) => [keyCap(keys[r.action]!)])]
    : null;
  const stepWords =
    unit === 'time'
      ? [m.secondsLess, m.secondsMore]
      : unit === 'points'
        ? [m.pointsLess, m.pointsMore]
        : [m.overLess, m.overMore];
  // The board before Play shows the picked length.
  const board =
    text.board && unit === 'time'
      ? { ...text.board, middle: clock(length) }
      : text.board && unit === 'points'
        ? { ...text.board, middle: lengthText(length) }
        : text.board;
  const toggleSound = () => {
    setSoundOn(!loud);
    setLoud(!loud);
  };
  return (
    <div className="pf-game-slot" style={slot ? { height: slot } : undefined}>
      {/* tabIndex -1: a click on the bar's text keeps the focus, and so the keys, in the game. */}
      <div
        ref={root}
        className="pf-game"
        role="group"
        aria-labelledby={titleId}
        aria-describedby={helpId}
        tabIndex={-1}
        data-full={popped || full ? '' : undefined}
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
        // Esc closes the settings first, then the popped-out game. Tab stays inside the open one.
        onKeyDown={(e) => {
          if (e.key === 'Escape' && panel) {
            e.stopPropagation();
            openPanel(false);
          } else if (e.key === 'Escape' && popped) close();
          else if (panel) trapTab(e, e.currentTarget.querySelector<HTMLElement>('.pf-game-card') ?? e.currentTarget);
          else if (popped || full) trapTab(e, e.currentTarget);
        }}
      >
        {/* The field: a wide strip with the scoreboard on top and Play in the middle, as on a pitch. */}
        <div
          className="pf-game-field"
          data-state={state}
          data-tall={game.tall && (state !== 'idle' || popped) ? '' : undefined}
          data-phone={game.phone ? '' : undefined}
          style={game.phone ? ({ '--pf-game-phone': game.phone } as CSSProperties) : undefined}
        >
          {Game && (state !== 'idle' || showDemo) ? (
            <Game
              key={state === 'idle' ? 'demo' : round}
              running={state === 'playing' || (state === 'idle' && !panel)}
              demo={state === 'idle'}
              level={level}
              length={length}
              keys={keys}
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
            <Board name={name} timeLeft={t.timeLeft} {...(board ?? { middle: `${text.score} ${score}` })} />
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
                {text.keys.map((k, i) => (
                  <span key={k.label}>
                    {(caps?.[i] ?? k.caps).map((c) => (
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
            {match ? (
              best > 0 && <span className="pf-game-rules">{fill(t.best, { n: best }).replace(/^\s*·\s*/, '')}</span>
            ) : (
              <span className="pf-game-rules">
                {text.rules}
                {best > 0 && fill(t.best, { n: best })}
              </span>
            )}
            {/* A game that does not run makes no sound. A game with match settings has Sound there. */}
            {!stopped && !match && (
              <button type="button" className="pf-button pf-game-small" aria-pressed={loud} onClick={toggleSound}>
                {t.sound}
              </button>
            )}
            {match && !stopped && !locked && (
              <button
                ref={gearButton}
                type="button"
                className="pf-button pf-game-small pf-game-gear"
                aria-haspopup="dialog"
                aria-expanded={panel}
                aria-label={fill(m.named, { level: m.levels[level] ?? '', length: lengthName(length) })}
                onClick={() => openPanel(true)}
              >
                {GEAR}
                <span>
                  {m.levels[level]} · {unit === 'overs' ? lengthText(length) : unit === 'time' ? clock(length) : length}
                </span>
              </button>
            )}
            {popped && typeof document !== 'undefined' && document.fullscreenEnabled && (
              <button
                type="button"
                className="pf-button pf-game-small pf-game-icon"
                aria-label={full ? t.leaveFullScreen : t.fullScreen}
                onClick={() => void toggleFull()}
              >
                {full ? MINIMIZE : MAXIMIZE}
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
            {popped && (
              <button type="button" className="pf-button pf-game-small" onClick={close}>
                {m.close}
              </button>
            )}
          </span>
        </div>
        {panel && match && (
          <div
            className="pf-game-panel"
            // A press on the dimmed backdrop closes the settings.
            onPointerDown={(e) => e.target === e.currentTarget && openPanel(false)}
          >
            <div className="pf-game-card" role="dialog" aria-modal="true" aria-labelledby={panelId}>
              <div className="pf-game-card-head">
                <h3 id={panelId}>{m.settings}</h3>
                <button type="button" className="pf-game-done" onClick={() => openPanel(false)}>
                  {t.done}
                </button>
              </div>
              <div className="pf-game-cols">
                <div className="pf-game-col">
                  <div role="group" aria-labelledby={`${panelId}-level`}>
                    <h4 id={`${panelId}-level`}>
                      {m.difficulty}{' '}
                      <span className="pf-game-hint" aria-hidden="true">
                        <kbd>1</kbd>
                        <kbd>2</kbd>
                        <kbd>3</kbd>
                      </span>
                    </h4>
                    <div className="pf-game-segment">
                      {m.levels.map((word, i) => (
                        <button key={i} type="button" aria-pressed={i === level} onClick={() => pick(i, length)}>
                          {word}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div role="group" aria-labelledby={`${panelId}-length`}>
                    <h4 id={`${panelId}-length`}>
                      {unit === 'time' ? m.time : unit === 'points' ? m.points : m.overs}{' '}
                      <span className="pf-game-hint" aria-hidden="true">
                        <kbd>Q</kbd>
                        <kbd>E</kbd>
                      </span>
                    </h4>
                    <div className="pf-game-stepper">
                      <button
                        type="button"
                        aria-label={fill(stepWords[0]!, { n: match.step })}
                        disabled={length - match.step < match.min}
                        onClick={() => pick(level, length - match.step)}
                      >
                        −
                      </button>
                      <output>{unit === 'time' ? clock(length) : length}</output>
                      <button
                        type="button"
                        aria-label={fill(stepWords[1]!, { n: match.step })}
                        disabled={length + match.step > match.max}
                        onClick={() => pick(level, length + match.step)}
                      >
                        +
                      </button>
                    </div>
                    <small>
                      {unit === 'time'
                        ? fill(m.timeRange, { min: match.min, max: match.max / 60 })
                        : unit === 'points'
                          ? fill(m.pointsRange, { min: match.min, max: match.max })
                          : fill(m.oversRange, { min: match.min, max: match.max, wickets: game.marks?.wickets ?? '' })}
                    </small>
                  </div>
                  <button type="button" className="pf-game-sound" aria-pressed={loud} onClick={toggleSound}>
                    {t.sound}
                  </button>
                </div>
                {/* Touch screens only (CSS): the buttons' size, opacity and height. */}
                <div className="pf-game-col pf-game-touch-only" role="group" aria-labelledby={`${panelId}-pads`}>
                  <h4 id={`${panelId}-pads`}>
                    {t.buttonsTitle}
                    <button type="button" className="pf-game-reset" onClick={() => savePads(PADS)}>
                      {t.resetButtons}
                    </button>
                  </h4>
                  {SLIDERS.map(([key, word, min, max, u]) => (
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
                      <output>{pads[key] + u}</output>
                    </label>
                  ))}
                </div>
                {remap && (
                  <div className="pf-game-remap" role="group" aria-labelledby={`${panelId}-keys`}>
                    <h4 id={`${panelId}-keys`}>
                      {m.keys}
                      <button
                        type="button"
                        className="pf-game-reset"
                        onClick={() => {
                          saveKeys(id, null);
                          setListen(null);
                          setNote('');
                        }}
                      >
                        {m.reset}
                      </button>
                    </h4>
                    <div className="pf-game-binds">
                      {remap.map((r) => (
                        <span key={r.action}>
                          {r.name(t)}
                          <button
                            type="button"
                            className="pf-game-key"
                            data-listening={listen === r.action ? '' : undefined}
                            aria-label={fill(m.keyName, { action: r.name(t), key: keyCap(keys[r.action]!) })}
                            onClick={() => {
                              setNote('');
                              setListen(listen === r.action ? null : r.action);
                            }}
                            onBlur={() => listen === r.action && setListen(null)}
                          >
                            {listen === r.action ? m.pressKey : keyCap(keys[r.action]!)}
                          </button>
                        </span>
                      ))}
                    </div>
                    <small role="status">{note || m.keysNote}</small>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
        <p className="sr-only" aria-live="polite">
          {said}
        </p>
      </div>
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
