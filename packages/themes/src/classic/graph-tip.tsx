'use client';
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
  type RefObject
} from 'react';
import { createPortal } from 'react-dom';
import { cn } from './cn';

/** The cell the pointer is on, and its words. */
export type GraphTipState = { anchor: Element; text: ReactNode } | null;
/** Shows a cell's tooltip, or closes it; a close from a pointer leaving the cell passes that event. */
export type GraphTipShow = (tip: GraphTipState, leave?: PointerEvent<Element>) => void;

// The graph's tooltip, drawn and placed here instead of by a tooltip library: its classes, attributes and
// placement are those base-ui gave it (side top, 8px off, collision padding 5, arrow padding 5).
const OFFSET = 8;
const PAD = 5;
/** As base-ui's tooltip group: one that opens this soon after another closed shows at once, with no fade. */
const INSTANT_MS = 400;

type Place = { x: number; y: number; side: 'top' | 'bottom'; arrow: number; origin: string };

function place(anchor: Element, floating: HTMLElement, arrow: HTMLElement): Place {
  const a = anchor.getBoundingClientRect();
  // Unrounded, as Floating UI measures: offsetWidth would round half pixels.
  const { width: w, height: h } = floating.getBoundingClientRect();
  const vw = document.documentElement.clientWidth;
  const vh = document.documentElement.clientHeight;
  // Shift along the side first, then flip to the bottom when the top has no room (base-ui's flip padding is 1px
  // more, and 1px more again on the side it leans away from).
  const x = Math.min(Math.max(a.left + a.width / 2 - w / 2, PAD), vw - PAD - w);
  const over = { top: PAD + 1 - (a.top - OFFSET - h), bottom: a.bottom + OFFSET + h - (vh - PAD - 2) };
  const side = over.top > 0 && over.bottom < over.top ? 'bottom' : 'top';
  const y = side === 'top' ? a.top - OFFSET - h : a.bottom + OFFSET;
  const size = parseFloat(getComputedStyle(arrow).width);
  const dpr = window.devicePixelRatio || 1;
  const round = (v: number) => Math.round(v * dpr) / dpr;
  // From the rounded place, as base-ui's arrow sat.
  const arrowX = Math.min(Math.max(a.left + a.width / 2 - round(x) - size / 2, PAD), w - size - PAD);
  return {
    x: round(x + window.scrollX),
    y: round(y + window.scrollY),
    side,
    arrow: arrowX,
    origin: `${arrowX + size / 2}px ${side === 'top' ? `calc(100% + ${OFFSET}px)` : `${-OFFSET}px`}`
  };
}

/**
 * One tooltip for every cell of a graph, put on the hovered cell. `show` is filled with the setter, so a hover
 * does not draw the graph again. Nothing is drawn until the first cell is hovered.
 */
export function GraphTip({ show }: { show: RefObject<GraphTipShow> }) {
  const [tip, setTip] = useState<GraphTipState>(null);
  const [last, setLast] = useState<GraphTipState>(null);
  const [instant, setInstant] = useState(false);
  const [pos, setPos] = useState<Place | null>(null);
  const closed = useRef(-Infinity);
  const open = useRef<GraphTipState>(null);
  const positioner = useRef<HTMLDivElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const arrow = useRef<HTMLDivElement>(null);
  if (tip && tip !== last) setLast(tip);
  const shown = tip ?? last;

  const hide = useRef(0);
  const over = useRef(false);
  const drop = useRef(() => {
    window.clearTimeout(hide.current);
    over.current = false;
    if (open.current) closed.current = performance.now();
    open.current = null;
    setTip(null);
  }).current;
  const set = useRef<GraphTipShow>((next, leave) => {
    window.clearTimeout(hide.current);
    if (!next && leave) {
      // Out of a cell over its tooltip's side, into the thin gap before the next cell: it stays until the pointer
      // leaves the graph, as base-ui's stayed for a pointer on its way to the tooltip.
      const svg = (leave.currentTarget as SVGGraphicsElement).ownerSVGElement;
      const cell = leave.currentTarget.getBoundingClientRect();
      const box = positioner.current?.getBoundingClientRect();
      const toward = box && (box.bottom <= cell.top ? leave.clientY <= cell.top : leave.clientY >= cell.bottom);
      if (svg && leave.relatedTarget === svg && toward) {
        svg.onpointerleave = () => set(null);
        return;
      }
    }
    // A close waits for the end of the task: the pointer may be on its way into the tooltip, or back to the cell.
    if (!next) {
      hide.current = window.setTimeout(() => !over.current && drop(), 0);
      return;
    }
    if (open.current?.anchor === next.anchor) return;
    setInstant(open.current !== null || performance.now() - closed.current < INSTANT_MS);
    open.current = next;
    setTip(next);
  }).current;
  useEffect(() => {
    show.current = set;
  }, [show, set]);

  // Placed before paint, and again each frame while it shows: the hovered cell grows a little.
  useLayoutEffect(() => {
    if (!shown) return;
    let frame = 0;
    const update = () => {
      if (positioner.current && arrow.current) {
        const next = place(shown.anchor, positioner.current, arrow.current);
        setPos((p) =>
          p && p.x === next.x && p.y === next.y && p.side === next.side && p.arrow === next.arrow ? p : next
        );
      }
      frame = requestAnimationFrame(update);
    };
    update();
    return () => cancelAnimationFrame(frame);
  }, [shown]);

  // While it shows: Escape, or a press on the cell, closes it. A tooltip shown again just as its
  // fade ended keeps its node, so the hide below is undone.
  useLayoutEffect(() => {
    if (!tip) return;
    positioner.current?.style.removeProperty('display');
    // At once, with no fade, as base-ui's went.
    const dismiss = () => {
      drop();
      setLast(null);
      setPos(null);
    };
    const key = (e: KeyboardEvent) => e.key === 'Escape' && dismiss();
    const press = (e: Event) => tip.anchor.contains(e.target as Node) && dismiss();
    document.addEventListener('keydown', key);
    document.addEventListener('pointerdown', press, true);
    return () => {
      document.removeEventListener('keydown', key);
      document.removeEventListener('pointerdown', press, true);
    };
  }, [tip, drop]);

  // Closing: the fade plays, then the tooltip goes. Hidden at once in the same task, so no frame shows it whole
  // again between the end of the fade and its removal.
  useEffect(() => {
    if (tip || !last) return;
    const el = positioner.current;
    const animations = popup.current?.getAnimations() ?? [];
    let live = true;
    Promise.all(animations.map((a) => a.finished)).then(
      () => {
        if (!live) return;
        if (el) el.style.display = 'none';
        setLast(null);
        setPos(null);
      },
      () => {}
    );
    return () => {
      live = false;
    };
  }, [tip, last]);

  if (!shown) return null;
  const state = {
    [tip ? 'data-open' : 'data-closed']: '',
    'data-side': pos?.side ?? 'top',
    'data-align': 'center'
  };
  return createPortal(
    <div data-base-ui-portal="">
      <div
        ref={positioner}
        {...state}
        role="presentation"
        className="isolate z-50"
        style={
          {
            position: 'absolute',
            top: 0,
            left: 0,
            '--transform-origin': pos?.origin,
            transform: pos ? `translate(${pos.x}px, ${pos.y}px)` : undefined,
            visibility: pos ? undefined : 'hidden'
          } as CSSProperties
        }
      >
        <div
          ref={popup}
          {...state}
          data-instant={tip && instant ? 'delay' : undefined}
          tabIndex={-1}
          data-slot="tooltip-content"
          className={cn(
            'tooltip-popup z-50 w-fit max-w-xs origin-[var(--transform-origin)] bg-foreground text-background',
            'rounded-lg px-4 py-2 text-sm will-change-transform',
            'selection:bg-background selection:text-foreground',
            'font-sans'
          )}
          // The pointer may rest on the tooltip itself, as on base-ui's.
          // A flag, not a cancel: React fires this enter before the graph's own leave event.
          onPointerEnter={() => (over.current = true)}
          onPointerLeave={() => {
            over.current = false;
            set(null);
          }}
        >
          <p>{shown.text}</p>
          <div
            ref={arrow}
            {...state}
            aria-hidden
            className={cn(
              'bg-foreground fill-foreground data-[side=bottom]:top-1 data-[side=left]:!top-1/2 data-[side=left]:-right-1 data-[side=left]:-translate-y-1/2 data-[side=right]:!top-1/2 data-[side=right]:-left-1 data-[side=right]:-translate-y-1/2 data-[side=top]:-bottom-2.5',
              'size-2.5 translate-y-[calc(-50%-2px)] rotate-45 rounded-sm',
              'data-[side=bottom]:rounded-br data-[side=top]:rounded-tl'
            )}
            style={{ position: 'absolute', left: pos?.arrow }}
          />
        </div>
      </div>
    </div>,
    document.body
  );
}
