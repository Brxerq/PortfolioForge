'use client';
import { useEffect, useState } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { useT } from '../lib/i18n';
import { BUILDER_MODE_KEY } from '../lib/mode';

type Mode = 'system' | 'light' | 'dark';
const MODES: [Mode, typeof Sun][] = [
  ['system', Monitor],
  ['light', Sun],
  ['dark', Moon]
];

/** Light or dark for the builder itself. The page's own mode lives in Design. */
export function ModeSwitch() {
  const [mode, setMode] = useState<Mode>('system');
  const t = useT().modes;
  useEffect(() => {
    const m = document.documentElement.getAttribute('data-mode');
    if (m === 'light' || m === 'dark') setMode(m);
  }, []);
  const pick = (m: Mode) => {
    setMode(m);
    const html = document.documentElement;
    if (m === 'system') html.removeAttribute('data-mode');
    else html.setAttribute('data-mode', m);
    try {
      if (m === 'system') localStorage.removeItem(BUILDER_MODE_KEY);
      else localStorage.setItem(BUILDER_MODE_KEY, m);
    } catch {
      // Without storage the choice lasts until reload.
    }
  };
  return (
    <div className="pf-bar-group" role="group" aria-label={t.group}>
      {MODES.map(([m, Icon]) => (
        <button
          key={m}
          type="button"
          className="pf-icon-button"
          aria-label={t[m]}
          title={t[m]}
          aria-pressed={mode === m}
          onClick={() => pick(m)}
        >
          <Icon aria-hidden />
        </button>
      ))}
    </div>
  );
}
