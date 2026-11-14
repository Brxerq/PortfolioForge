'use client';
import { useStrings } from '../classic/strings';
import { apply, paletteOption, useActivePalette } from '../classic/palette-switch';

/**
 * The Terminal corner dock: the colour schemes as a listing, each a command. Shown on wide screens with a
 * mouse (terminal.css). Hidden for the owner's own colours: a visitor's pick could never come back to them.
 */
export function TerminalDock({ options }: { options: ReturnType<typeof paletteOption>[] }) {
  const active = useActivePalette();
  const strings = useStrings();
  if (active === 'custom') return null;
  return (
    <nav className="term-dock" aria-label={strings.colours}>
      <p className="term-dock-bar" aria-hidden>
        ~/colors
      </p>
      <ul>
        {options.map((o, i) => {
          const on = o.id === active || (i === 0 && !options.some((x) => x.id === active));
          return (
            <li key={o.id}>
              <button type="button" aria-pressed={on} onClick={() => apply(o.id)}>
                <span aria-hidden>{on ? '▸' : ' '}</span> {strings.colorsUse.replace('{id}', o.id)}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
