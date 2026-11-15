'use client';
import { useState } from 'react';
import { PauseIcon } from 'lucide-react';

/**
 * The skills marquee: the names scroll by (decoration: the same names are in the sheet, so the strip is hidden from
 * screen readers). It stops while pointed at or focused, and the button stops it until pressed again (WCAG 2.2.2).
 * Without motion nothing moves and studio.css hides the button.
 */
export function Marquee({ names, tone, pause }: { names: string[]; tone: number; pause: string }) {
  const [paused, setPaused] = useState(false);
  const track = (copy?: boolean) => (
    <ul className="st-marquee-track" data-copy={copy || undefined}>
      {names.map((name, i) => (
        <li key={i}>{name}</li>
      ))}
    </ul>
  );
  return (
    <div data-tile="f" data-tone={tone} className="st-marquee" data-paused={paused || undefined}>
      <div className="st-marquee-row" aria-hidden>
        {track()}
        {track(true)}
      </div>
      <button
        type="button"
        className="st-marquee-pause"
        aria-label={pause}
        aria-pressed={paused}
        onClick={() => setPaused(!paused)}
      >
        <PauseIcon aria-hidden className="size-5" />
      </button>
    </div>
  );
}
