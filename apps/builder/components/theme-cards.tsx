'use client';
import { useEffect, useId, useRef, useState } from 'react';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { themes, type Theme } from '@portfolioforge/themes';
import type { FromPreview, ToPreview } from '../lib/messages';
import { switchTheme } from '../lib/presets';
import './theme-cards.css';

/** How long the cards wait after an edit before they draw again: typing stays cheap. */
const SEND_DELAY_MS = 300;
/** The width the card's page lays out at (px): wide enough for the hero's own layout, small enough to stay cheap. */
const FRAME_WIDTH = 640;

/**
 * The page a card draws: the person's own hero and the next section, in that theme, without motion.
 * The current theme keeps the person's own look; another one starts from its defaults, as picking it would.
 */
function cardConfig(config: PortfolioConfig, theme: Theme): PortfolioConfig {
  const c = theme.id === config.look.theme ? config : switchTheme(config, theme);
  const hero = c.sections.findIndex((s) => s.kind === 'hero');
  const sections = hero < 0 ? c.sections.slice(0, 1) : c.sections.slice(hero, hero + 2);
  return {
    ...c,
    sections,
    look: { ...c.look, motion: 'none', style: { ...c.look.style, canvas: 'none' } },
    decor: { ...c.decor, pointer: { ...c.decor.pointer, variant: 'none' } }
  };
}

/** A small live page of the person's own content in one theme. It is a picture only: no focus, no clicks. */
function Thumb({ config, theme }: { config: PortfolioConfig; theme: Theme }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const latest = useRef(config);
  latest.current = config;
  const send = () => {
    const msg: ToPreview = { type: 'config', config: cardConfig(latest.current, theme), selected: null, changed: null };
    frame.current?.contentWindow?.postMessage(msg, location.origin);
  };

  useEffect(() => {
    const timer = setTimeout(send, SEND_DELAY_MS);
    return () => clearTimeout(timer);
  }, [config]);
  useEffect(() => {
    const onMessage = (e: MessageEvent<FromPreview>) => {
      if (e.origin === location.origin && e.source === frame.current?.contentWindow && e.data?.type === 'ready') send();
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
    <span ref={box} className="pf-theme-thumb" aria-hidden="true" inert>
      <iframe
        ref={frame}
        src="/preview"
        title={`${theme.label}: small preview`}
        tabIndex={-1}
        loading="lazy"
        style={{ width: FRAME_WIDTH, height: FRAME_WIDTH * 0.75, transform: `scale(${scale})` }}
      />
    </span>
  );
}

/**
 * The theme choice as cards, each a small live page of the person's own content in that theme.
 * Native radios: arrow keys move and pick, as in any radio group.
 */
export function ThemeCards({ config, onPick }: { config: PortfolioConfig; onPick: (theme: Theme) => void }) {
  const id = useId();
  return (
    <div className="pf-field">
      <span id={id} className="pf-label">
        Theme
      </span>
      <div className="pf-theme-cards" role="radiogroup" aria-labelledby={id}>
        {Object.values(themes).map((t) => (
          <label key={t.id} className="pf-theme-card">
            <input
              type="radio"
              name={id}
              value={t.id}
              checked={config.look.theme === t.id}
              onChange={() => onPick(t)}
            />
            <Thumb config={config} theme={t} />
            <span className="pf-theme-name">{t.label}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
