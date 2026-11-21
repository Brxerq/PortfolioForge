'use client';
import { useStrings } from './strings';
import { createContext, useContext, useEffect, useRef, useSyncExternalStore } from 'react';
import { cn } from './cn';
import { syncDark } from './mode';
import { paletteKey } from './palette-switch';
import { useMounted } from './is-mac';

/** The themes a visitor may switch between, the page's own first (look.visitorThemes). Empty: no switch. */
export const VisitorThemes = createContext<{ id: string; label: string }[]>([]);

function subscribe(change: () => void) {
  const mo = new MutationObserver(change);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => mo.disconnect();
}
/**
 * The theme on <html>. The server does not know a visitor's saved theme, so it renders the page's own (`main`).
 * The pre-paint script hides the page (data-pf-pending) while <html> names a theme the server did not draw: once
 * this theme is drawn, the page shows.
 */
export function useActiveTheme(main: string) {
  const active = useSyncExternalStore(
    subscribe,
    () => document.documentElement.getAttribute('data-theme') ?? main,
    () => main
  );
  useEffect(() => {
    const root = document.documentElement;
    if (active === root.getAttribute('data-theme')) root.removeAttribute('data-pf-pending');
  }, [active]);
  return active;
}

/** A switch swaps the whole shell, so the pressed button is gone: the new shell's button takes the focus. */
let refocus = false;

/**
 * Shows another theme. <html> carries each theme's attributes (data-visitor-looks, from the engine); the saved
 * mode and that theme's saved palette then apply on top, in the same order as the engine's pre-paint script,
 * which reads `pf-theme` on the next visit.
 */
export function applyTheme(id: string) {
  const root = document.documentElement;
  let looks: Record<string, Record<string, string>> = {};
  try {
    looks = JSON.parse(root.getAttribute('data-visitor-looks') ?? '{}');
  } catch {
    // no map: nothing to switch to
  }
  if (!Object.hasOwn(looks, id)) return;
  const look = looks[id]!;
  refocus = true;
  // A theme that follows the system sets no data-mode.
  root.removeAttribute('data-mode');
  // The last theme's own choices (data-opt-*) go; the new theme sets its own.
  for (const name of root.getAttributeNames())
    if (name.startsWith('data-opt-') && !Object.hasOwn(look, name)) root.removeAttribute(name);
  for (const [name, value] of Object.entries(look)) root.setAttribute(name, value);
  try {
    localStorage.setItem('pf-theme', id);
    const mode = localStorage.getItem('pf-mode');
    if (mode === 'light' || mode === 'dark') root.setAttribute('data-mode', mode);
    const palette = localStorage.getItem(paletteKey(id));
    if (palette && look['data-palette'] !== 'custom' && /^[a-z][a-z0-9-]*$/.test(palette))
      root.setAttribute('data-palette', palette);
  } catch {
    // storage is blocked: the choice lasts for this visit
  }
  syncDark();
}

/**
 * The visitor's theme switch for a shell's top bar: one button that goes to the next theme and names it.
 * Draws nothing unless the page offers more than one theme, and keeps it hidden until the page's script runs.
 */
export function ThemeSwitch({ className }: { className?: string }) {
  const themes = useContext(VisitorThemes);
  const active = useActiveTheme(themes[0]?.id ?? '');
  const strings = useStrings();
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!refocus) return;
    refocus = false;
    button.current?.focus();
  }, []);
  // Without JS the button would do nothing, so it shows only once the page runs.
  const mounted = useMounted();
  if (themes.length < 2) return null;
  const next = themes[(themes.findIndex((t) => t.id === active) + 1) % themes.length]!;
  return (
    <button
      ref={button}
      type="button"
      onClick={() => applyTheme(next.id)}
      hidden={!mounted}
      style={mounted ? undefined : { display: 'none' }}
      // Starts with the words on the button, so speech input finds it by what it shows.
      aria-label={strings.switchTheme.replace('{theme}', next.label)}
      className={cn('inline-flex cursor-pointer items-center gap-1.5', className)}
    >
      <svg
        viewBox="0 0 16 16"
        className="size-[1em] shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        aria-hidden="true"
      >
        <rect x="1.75" y="1.75" width="9" height="9" rx="1.5" />
        <path d="M5.25 14.25h7.5a1.5 1.5 0 0 0 1.5-1.5v-7.5" />
      </svg>
      {/* On a phone the bar has room for the icon only; the name is still the button's label. */}
      <span className="hidden sm:inline">{next.label}</span>
    </button>
  );
}
