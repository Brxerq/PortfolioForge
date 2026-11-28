'use client';
import { type PointerEvent, useEffect, useRef } from 'react';

// Glyphs on a 24 by 24 grid, drawn in the button's text colour.
const TRAIL = { fill: 'none', stroke: 'currentColor', strokeWidth: 3, strokeLinecap: 'round' } as const;
const BALL_UP = (
  <>
    <circle cx="17" cy="7" r="5.5" />
    <path d="M3 21c1-5.5 3.5-9 8-11" strokeDasharray="0.1 5" {...TRAIL} />
  </>
);
const GLYPHS = {
  left: <path d="M15.5 4.5v15L5 12z" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />,
  right: <path d="M8.5 4.5v15L19 12z" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />,
  jump: <path d="M6 12l6-6 6 6M6 19l6-6 6 6" {...TRAIL} strokeLinejoin="round" />,
  // A boot, toe to the right.
  kick: <path d="M5 2.5h7V11l7.2 3.3c1.7.8 2.8 2.2 2.8 4V21H5z" />,
  // A ball going up: a chip, a loft.
  chip: BALL_UP,
  loft: BALL_UP,
  // A ball straight up.
  set: (
    <>
      <circle cx="12" cy="6.5" r="5.5" />
      <path d="M12 16v6" strokeDasharray="0.1 5" {...TRAIL} />
    </>
  ),
  // A ball smashed down.
  hit: (
    <>
      <circle cx="16.5" cy="16.5" r="4.5" />
      <path d="M3.5 8.5l5 5M8 3.5l5.5 5.5M3 3l7 7" {...TRAIL} />
    </>
  ),
  // A bat.
  swing: (
    <g transform="rotate(45 12 12)">
      <rect x="9" y="8.5" width="6" height="14.5" rx="2" />
      <rect x="10.9" y="0.5" width="2.2" height="9" rx="1.1" />
    </g>
  )
};

/** One touch button: what a screen reader says, an optional short caption, its glyph, and what a press does. */
export type TouchButton = {
  name: string;
  label?: string;
  icon: keyof typeof GLYPHS;
  down: () => void;
  up?: () => void;
};

/**
 * A touch zone in one corner of the field: a finger anywhere in it presses the nearest button, a thumb can slide to
 * the next one, and two fingers hold two buttons. `cluster` puts the last button, the main action, big in the
 * corner, the first to its left and the second above it. The buttons stay real buttons for the keyboard and screen
 * readers: Enter or Space presses one for a short step.
 */
export function TouchPad({ buttons, on, cluster }: { buttons: TouchButton[]; on: boolean; cluster?: boolean }) {
  // Which button each finger holds.
  const fingers = useRef(new Map<number, number>());
  const steps = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => {
    const list = steps.current;
    return () => list.forEach(clearTimeout);
  }, []);
  // Paused or over: let go of every held button.
  useEffect(() => {
    if (on) return;
    fingers.current.clear();
  }, [on]);

  const set = (pad: HTMLElement, i: number, down: boolean) => {
    // Two fingers on one button: it stays down until the last one leaves.
    if (!down && [...fingers.current.values()].includes(i)) return;
    (pad.children[i] as HTMLElement).dataset.down = String(down);
    if (down) {
      // A short buzz where the phone has one; iPhone Safari has none.
      navigator.vibrate?.(8);
      buttons[i]!.down();
    } else buttons[i]!.up?.();
  };
  // How far a finger is from a button's edge, so a bigger button wins more of the space around it.
  const gap = (pad: HTMLElement, i: number, x: number, y: number) => {
    const r = pad.children[i]!.getBoundingClientRect();
    return Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2)) - r.width / 2;
  };
  const nearest = (pad: HTMLElement, x: number, y: number) =>
    buttons.reduce((best, _, i) => (gap(pad, i, x, y) < gap(pad, best, x, y) ? i : best), 0);

  const down = (e: PointerEvent<HTMLDivElement>) => {
    // Keeps the focus where it is (a blur lets go of the keys) and lets a thumb hold or slide.
    e.preventDefault();
    if (!on) return;
    const pad = e.currentTarget;
    const i = nearest(pad, e.clientX, e.clientY);
    pad.setPointerCapture?.(e.pointerId);
    fingers.current.set(e.pointerId, i);
    set(pad, i, true);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const pad = e.currentTarget;
    const was = fingers.current.get(e.pointerId);
    if (was === undefined) return;
    const i = nearest(pad, e.clientX, e.clientY);
    // Some slack, so a thumb resting between two buttons does not flick between them.
    if (i === was || gap(pad, i, e.clientX, e.clientY) + 8 > gap(pad, was, e.clientX, e.clientY)) return;
    fingers.current.delete(e.pointerId);
    set(pad, was, false);
    fingers.current.set(e.pointerId, i);
    set(pad, i, true);
  };
  // Lift, cancel and lost capture all end here; the second call for one finger does nothing.
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const was = fingers.current.get(e.pointerId);
    if (was === undefined) return;
    fingers.current.delete(e.pointerId);
    set(e.currentTarget, was, false);
  };

  return (
    <div
      className="pf-game-touchpad"
      data-cluster={cluster ? '' : undefined}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onLostPointerCapture={up}
      onContextMenu={(e) => e.preventDefault()}
    >
      {buttons.map((b, i) => (
        <button
          key={b.name}
          type="button"
          className="pf-game-disc"
          data-main={cluster && i === buttons.length - 1 ? '' : undefined}
          aria-label={b.name}
          disabled={!on}
          // A pointer press is the pad's; a click with no pointer (Enter or Space) is a short step.
          onClick={(e) => {
            if (e.detail !== 0) return;
            b.down();
            steps.current.push(setTimeout(() => b.up?.(), 150));
          }}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
            {GLYPHS[b.icon]}
          </svg>
          {b.label && <span aria-hidden="true">{b.label}</span>}
        </button>
      ))}
    </div>
  );
}
