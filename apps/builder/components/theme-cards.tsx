'use client';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { dirFor } from '@portfolioforge/engine';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { themes, type Theme } from '@portfolioforge/themes';
import { fill, useLang, useT } from '../lib/i18n';
import type { FromPreview, ToPreview } from '../lib/messages';
import { switchTheme } from '../lib/presets';
import './theme-cards.css';

/** How long the cards wait after an edit before they draw again: typing stays cheap. */
const SEND_DELAY_MS = 800;
type Mode = PortfolioConfig['look']['mode'];
/** The width the card's page lays out at (px): wide enough for the hero's own layout, small enough to stay cheap. */
const FRAME_WIDTH = 640;

/**
 * The page a card draws: the person's own hero and the next shown section, in that theme as picking it would set
 * it, without motion.
 */
function cardConfig(config: PortfolioConfig, theme: Theme, pickedMode?: Mode): PortfolioConfig {
  const c = switchTheme(config, theme, pickedMode);
  const shown = c.sections.filter((s) => s.enabled);
  const hero = shown.findIndex((s) => s.kind === 'hero');
  const sections = hero < 0 ? shown.slice(0, 1) : shown.slice(hero, hero + 2);
  return {
    ...c,
    sections,
    look: { ...c.look, motion: 'none', style: { ...c.look.style, canvas: 'none' } },
    decor: { ...c.decor, pointer: { ...c.decor.pointer, variant: 'none' } }
  };
}

/** A small live page of the person's own content in another theme. It is a picture only: no focus, no clicks. */
function Thumb({ config, theme, pickedMode }: { config: PortfolioConfig; theme: Theme; pickedMode?: Mode }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const t = useT().themes;
  // Only what the card draws: an edit further down the page sends nothing.
  const json = JSON.stringify(cardConfig(config, theme, pickedMode));
  const latest = useRef(json);
  latest.current = json;
  const sent = useRef('');
  const send = () => {
    if (sent.current === latest.current) return;
    sent.current = latest.current;
    const msg: ToPreview = {
      type: 'config',
      config: JSON.parse(latest.current),
      selected: null,
      changed: null,
      language: null
    };
    frame.current?.contentWindow?.postMessage(msg, location.origin);
  };

  useEffect(() => {
    const timer = setTimeout(send, SEND_DELAY_MS);
    return () => clearTimeout(timer);
  }, [json]);
  useEffect(() => {
    const onMessage = (e: MessageEvent<FromPreview>) => {
      if (e.origin !== location.origin || e.source !== frame.current?.contentWindow || e.data?.type !== 'ready') return;
      sent.current = '';
      send();
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  // The page lays out at FRAME_WIDTH, then shrinks to the card's width.
  const box = useRef<HTMLSpanElement>(null);
  const [scale, setScale] = useState(0);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => e && setScale(e.contentRect.width / FRAME_WIDTH));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    // Left to right: the frame scales from its top left corner, which in a right-to-left box hangs outside the card.
    <span ref={box} className="pf-theme-thumb" dir="ltr" aria-hidden="true" inert>
      <iframe
        ref={frame}
        src="/preview"
        title={fill(t.smallPreview, { theme: theme.label })}
        tabIndex={-1}
        style={{ width: FRAME_WIDTH, height: FRAME_WIDTH * 0.75, transform: `scale(${scale})` }}
      />
    </span>
  );
}

const STEP: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

/**
 * The theme choice as cards. Each other theme shows a small live page of the person's own content.
 * A radio group with roving focus: arrow keys only move between the cards; a click, Space or Enter picks one.
 */
export function ThemeCards({
  config,
  pickedMode,
  onPick
}: {
  config: PortfolioConfig;
  /** The mode the person set themselves (`Snapshot.pickedMode`), so each card shows what picking it gives. */
  pickedMode?: Mode;
  onPick: (theme: Theme) => void;
}) {
  const id = useId();
  const m = useT().themes;
  // Right to left, the cards are drawn from the right: ArrowLeft moves on.
  const flip = dirFor(useLang()) === 'rtl' ? -1 : 1;
  const list = Object.values(themes);
  const checked = Math.max(
    0,
    list.findIndex((t) => t.id === config.look.theme)
  );
  const [active, setActive] = useState(checked);
  // A theme picked elsewhere (Undo, the AI) moves the tab stop to its card.
  useEffect(() => setActive(checked), [checked]);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  // Thumbnails load only once the cards are on screen (a hidden pane never intersects).
  const group = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = group.current;
    if (!el || seen) return;
    const io = new IntersectionObserver((entries) => entries[entries.length - 1]?.isIntersecting && setSeen(true));
    io.observe(el);
    return () => io.disconnect();
  }, [seen]);

  const onKeyDown = (e: KeyboardEvent) => {
    const step = e.key === 'ArrowLeft' || e.key === 'ArrowRight' ? STEP[e.key]! * flip : STEP[e.key];
    let next = step === undefined ? -1 : (active + step + list.length) % list.length;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = list.length - 1;
    if (next < 0) return;
    e.preventDefault();
    setActive(next);
    buttons.current[next]?.focus();
  };

  return (
    <div className="pf-field">
      <span id={id} className="pf-label">
        {m.label}
      </span>
      <div
        ref={group}
        className="pf-theme-cards"
        role="radiogroup"
        aria-labelledby={id}
        onKeyDown={onKeyDown}
        onBlur={(e) => {
          // Leaving the group: the next Tab in lands on the picked theme again.
          if (!e.currentTarget.contains(e.relatedTarget)) setActive(checked);
        }}
      >
        {list.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              buttons.current[i] = el;
            }}
            type="button"
            role="radio"
            className="pf-theme-card"
            aria-checked={i === checked}
            aria-labelledby={`${id}-${t.id}`}
            tabIndex={i === active ? 0 : -1}
            onFocus={() => setActive(i)}
            onClick={() => onPick(t)}
          >
            {i === checked ? (
              <span className="pf-theme-thumb pf-theme-current">{m.shown}</span>
            ) : seen ? (
              <Thumb config={config} theme={t} pickedMode={pickedMode} />
            ) : (
              <span className="pf-theme-thumb" />
            )}
            <span id={`${id}-${t.id}`} className="pf-theme-name">
              {t.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
