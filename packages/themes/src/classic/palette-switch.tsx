'use client';
import { useStrings } from './strings';
import { createContext, type CSSProperties, type MouseEvent, useContext, useId, useSyncExternalStore } from 'react';
import { PALETTES, type Palette } from './palettes';
import { Tooltip } from './tooltip';
import { lensSwitch } from './lens-switch';
import { cn } from './cn';
import { useMounted } from './is-mac';

/** A switch option from a palette of any theme: its page colours, link colours and amber. */
export const paletteOption = (p: Palette) => ({
  id: p.id,
  name: p.name,
  light: p.light.background,
  dark: p.dark.background,
  accent: p.light.link,
  darkAccent: p.dark.link,
  info: p.light.info
});

/** The page's own colours (classic.css), then the palettes in palettes.ts. */
export const OPTIONS = [
  {
    id: 'default',
    name: 'Match day',
    light: '#fcfcfe',
    dark: '#070a14',
    accent: '#2e5ce6',
    darkAccent: '#5b84f7',
    info: '#e8930c'
  },
  ...PALETTES.map((p) => paletteOption(p))
];
/** The palettes the switch offers. A theme's shell provides its own; Classic's are the default. */
export const PaletteOptions = createContext(OPTIONS);

/** Where the visitor's pick is kept: one key per theme, so Classic's pick never lands on another theme. */
export const paletteKey = (theme: string | null) =>
  !theme || theme === 'classic' ? 'pf-palette' : `pf-palette-${theme}`;

/** A swatch cell (size-7) plus the gap (gap-0.5): the sliding ring moves in these steps. In rem, as the page scales on desktop. */
const STEP = '1.875rem';

/** The palette is the data-palette attribute on <html>. The engine's pre-paint script sets the saved one before the first paint. */
export function apply(id: string) {
  document.documentElement.setAttribute('data-palette', id);
  try {
    localStorage.setItem(paletteKey(document.documentElement.getAttribute('data-theme')), id);
  } catch {
    // storage is blocked: the choice lasts for this visit
  }
}

/** Watches the attribute on <html>, so every switch on the page follows the palette whoever sets it. */
function subscribe(change: () => void) {
  const mo = new MutationObserver(change);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-palette'] });
  return () => mo.disconnect();
}
const read = () => document.documentElement.getAttribute('data-palette') ?? 'default';
/** The palette id on <html>. The server does not know the saved palette, so it renders the default. */
export const useActivePalette = () => useSyncExternalStore(subscribe, read, () => 'default');

/**
 * Colour palettes for the Classic page, as a row of swatches with a ring that slides to the chosen one.
 * A click opens the new colours as the glass circle of the light/dark switch, from the swatch.
 * `framed` draws the row's own border; the theme dock leaves it off.
 */
export function PaletteSwitch({ className, framed = true }: { className?: string; framed?: boolean }) {
  const active = useActivePalette();
  const options = useContext(PaletteOptions);
  const index = Math.max(
    0,
    options.findIndex((o) => o.id === active)
  );
  // The row shows twice (the dock and the social links), so each gets its own radio group.
  const name = useId();
  const strings = useStrings();
  // Without JS a swatch would do nothing, so the row shows only once the page runs.
  const mounted = useMounted();
  // The owner's own colours have no swatch here: a visitor's pick could never come back to them.
  if (active === 'custom') return null;

  const choose = (id: string, event?: MouseEvent<HTMLElement>) => {
    if (id === active) return;
    // While a circle is still open, or from the keyboard, the colours change at once: arrow keys must never be dropped.
    if (!event || event.detail === 0 || document.documentElement.hasAttribute('data-lens')) return apply(id);
    const box = event.currentTarget.getBoundingClientRect();
    lensSwitch(() => apply(id), { x: box.left + box.width / 2, y: box.top + box.height / 2 });
  };

  return (
    <fieldset
      hidden={!mounted}
      style={mounted ? undefined : { display: 'none' }}
      className={cn(
        'palette-row relative flex items-center gap-0.5',
        framed && 'rounded-lg border border-line p-1',
        className
      )}
    >
      <legend className="sr-only">{strings.colours}</legend>
      <span
        aria-hidden
        className={cn(
          'palette-ring prism pointer-events-none absolute size-7 rounded-md',
          framed ? 'start-1 top-1' : 'start-0 top-0'
        )}
        style={{ transform: `translateX(calc(${index} * ${STEP} * var(--pf-x, 1)))` }}
      />
      {options.map((o, i) => (
        <Tooltip key={o.id} label={o.name}>
          <label
            onClick={(event) => {
              // The label's click also checks the radio; take it here, so a mouse click gets the circle.
              event.preventDefault();
              choose(o.id, event);
            }}
            style={{ '--i': i } as CSSProperties}
            className="palette-swatch relative grid size-7 cursor-pointer place-items-center rounded-md has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-1 has-[:focus-visible]:outline-[var(--link-color)]"
            data-on={o.id === active || undefined}
          >
            <input
              type="radio"
              name={name}
              value={o.id}
              checked={o.id === active}
              onChange={() => choose(o.id)}
              className="sr-only"
            />
            <span className="sr-only">{o.name}</span>
            {/* Light and dark page colour, split on the diagonal, with the link colour in the middle. */}
            <i
              aria-hidden
              className="palette-dot size-4 rounded-full"
              style={{
                background: `radial-gradient(circle, ${o.accent} 0 34%, transparent 38%), linear-gradient(135deg, ${o.light} 50%, ${o.dark} 50%)`,
                boxShadow: 'inset 0 0 0 1px rgb(128 128 128 / 0.45)'
              }}
            />
          </label>
        </Tooltip>
      ))}
    </fieldset>
  );
}
