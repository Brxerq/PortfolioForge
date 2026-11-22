'use client';
import { useStrings } from './strings';
import { type MouseEvent, useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { lensSwitch } from './lens-switch';
import { OPTIONS, apply, useActivePalette } from './palette-switch';
import styles from './scoreboard-dock.module.css';

// shortcut: the board lists only Classic, the theme this dock draws in; other themes (`look.visitorThemes`) are
// reached by ThemeSwitch in the top bar. Add rows here if the dock should switch themes too.
const THEMES = [{ title: 'Classic', href: '#main' }];
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const NAME_CELLS = Math.max(...OPTIONS.map((o) => o.name.length));
const STEP_MS = 45;

const REDUCED = '(prefers-reduced-motion: reduce)';
const watchReduced = (onChange: () => void) => {
  const query = window.matchMedia(REDUCED);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};
const useReduced = () =>
  useSyncExternalStore(
    watchReduced,
    () => window.matchMedia(REDUCED).matches,
    () => false
  );

/**
 * Letters on split-flap cells. When `text` or `replay` changes, each cell flips through random
 * letters and settles on its own letter, left to right. With reduced motion the text just shows.
 */
function Flaps({ text, cells, replay = 0 }: { text: string; cells: number; replay?: number }) {
  const reduced = useReduced();
  const target = text.toUpperCase().padEnd(cells).slice(0, cells);
  const [shown, setShown] = useState(target);

  useEffect(() => {
    if (reduced) return;
    let frame = 0;
    const timer = window.setInterval(() => {
      frame += 1;
      const next = Array.from(target, (letter, i) =>
        letter === ' ' || frame >= 3 + i ? letter : LETTERS[Math.floor(Math.random() * LETTERS.length)]
      ).join('');
      setShown(next);
      if (frame >= 3 + cells) window.clearInterval(timer);
    }, STEP_MS);
    return () => window.clearInterval(timer);
  }, [target, replay, cells, reduced]);

  const out = reduced ? target : shown;
  return (
    <span className={styles.flaps} aria-hidden>
      {Array.from(out, (letter, i) => (
        // A new key per letter restarts the flip.
        <span key={`${i}${letter}`} className={styles.flap} data-blank={letter === ' ' || undefined}>
          {letter}
        </span>
      ))}
    </span>
  );
}

/**
 * A palette as a halves kit: the light page colour on the left, the dark one on the right, a chest
 * band in each side's link colour and a collar in the "now" colour.
 */
function Shirt({ option, no }: { option: (typeof OPTIONS)[number]; no: number }) {
  // Plain letters only: some useId characters break url(#…).
  const clip = `shirt${useId().replace(/\W/g, '')}`;
  const body = 'M11 3 7 4.5 1.5 9.5 5 14 8 12V29.5H24V12L27 14 30.5 9.5 25 4.5 21 3C19.5 5.6 12.5 5.6 11 3Z';
  return (
    <svg className={styles.swatch} viewBox="0 0 32 32" aria-hidden>
      <clipPath id={clip}>
        <path d={body} />
      </clipPath>
      <linearGradient id={`${clip}s`} x2="1" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
        <stop offset="0.55" stopColor="#fff" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.22" />
      </linearGradient>
      <g clipPath={`url(#${clip})`}>
        <rect width="16" height="32" fill={option.light} />
        <rect x="16" width="16" height="32" fill={option.dark} />
        <rect y="15" width="16" height="4" fill={option.accent} />
        <rect x="16" y="15" width="16" height="4" fill={option.darkAccent} />
        {/* Sleeve cuffs, and a soft light from the top left. */}
        <path d="M0 8 6 14M32 8 26 14" stroke={option.info} strokeWidth="2.2" />
        <rect width="32" height="32" fill={`url(#${clip}s)`} />
      </g>
      {/* A squad number: some palettes are close (Match day and Radix are both blue), the number tells them apart. */}
      <text
        x="16"
        y="28.5"
        textAnchor="middle"
        fontSize="11"
        fontWeight="800"
        fill="#fff"
        stroke="rgb(0 0 0 / 0.65)"
        strokeWidth="1.2"
        paintOrder="stroke"
      >
        {no}
      </text>
      <path d="M11 3C12.5 5.6 19.5 5.6 21 3" fill="none" stroke={option.info} strokeWidth="1.8" strokeLinecap="round" />
      <path d={body} fill="none" stroke="rgb(0 0 0 / 0.45)" strokeWidth="0.8" strokeLinejoin="round" />
    </svg>
  );
}

function ThemeRow({ index, current }: { index: number; current: boolean }) {
  const theme = THEMES[index]!;
  const [replay, setReplay] = useState(0);
  return (
    <a
      href={theme.href}
      className={styles.row}
      aria-current={current ? 'page' : undefined}
      onMouseEnter={() => setReplay((n) => n + 1)}
    >
      <span className={styles.no} aria-hidden>
        0{index + 1}
      </span>
      <span className="sr-only">{theme.title}</span>
      <Flaps text={theme.title} cells={8} replay={replay} />
      {current && (
        <span className={styles.live} aria-hidden>
          ● live
        </span>
      )}
    </a>
  );
}

/**
 * The Classic page's corner dock, as a stadium scoreboard. Themes are fixtures on split-flap
 * letters. The colour palettes are tiles that show each palette's page colours, light and dark side
 * by side, with its link stripe and its "now" dot. A pick flips the tile, flips the name on the
 * board and opens the new colours as the glass circle.
 */
export function ScoreboardDock() {
  const strings = useStrings();
  const active = useActivePalette();
  const dockRef = useRef<HTMLElement>(null);
  const [hover, setHover] = useState<string | null>(null);
  const shownName = OPTIONS.find((o) => o.id === (hover ?? active))?.name ?? '';

  const choose = (event: MouseEvent<HTMLButtonElement>, id: string) => {
    if (id === active) return;
    const dock = dockRef.current;
    // From the keyboard, or while a circle is open, the colours change at once: no choice is dropped.
    if (!dock || event.detail === 0 || document.documentElement.hasAttribute('data-lens')) return apply(id);
    const box = event.currentTarget.getBoundingClientRect();
    // The dock is its own layer in the glass circle (classic.css), so its flips play live while the page recolours.
    dock.style.viewTransitionName = 'theme-dock';
    void lensSwitch(() => apply(id), { x: box.left + box.width / 2, y: box.top + box.height / 2 }).finally(() => {
      dock.style.viewTransitionName = '';
    });
  };

  return (
    <nav ref={dockRef} className={styles.dock} aria-label={strings.themesAndColours}>
      <span className={styles.top} aria-hidden>
        <span className={styles.lamp} />
        {strings.themes}
      </span>
      {THEMES.map((theme, index) => (
        <ThemeRow key={theme.title} index={index} current={index === 0} />
      ))}

      {/* Own colours have no tile, so a visitor's pick could not come back to them. */}
      {active === 'custom' ? null : (
        <>
          <span className={styles.sub} aria-hidden>
            {strings.colours}
          </span>
          <Flaps text={shownName} cells={NAME_CELLS} />
          <span className={styles.tiles} role="group" aria-label={strings.colours} onMouseLeave={() => setHover(null)}>
            {OPTIONS.map((option, index) => (
              <button
                key={option.id}
                type="button"
                className={styles.tile}
                aria-label={option.name}
                aria-pressed={option.id === active}
                onMouseEnter={() => setHover(option.id)}
                onFocus={() => setHover(option.id)}
                onBlur={() => setHover(null)}
                onClick={(event) => choose(event, option.id)}
              >
                {/* key: a new pick restarts the flip. */}
                <Shirt key={option.id === active ? 'on' : 'off'} option={option} no={index + 1} />
              </button>
            ))}
          </span>
        </>
      )}
    </nav>
  );
}
