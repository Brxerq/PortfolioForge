'use client';
import { useState } from 'react';
import { PauseIcon, PlayIcon } from 'lucide-react';

/**
 * The skills marquee: the names run across the field (decoration: the same names are in the lists under it, so the
 * strip is hidden from screen readers). The button stops it until pressed again (WCAG 2.2.2); nothing else stops it,
 * so focus on the button never holds it. Without motion nothing moves and studio.css hides the button.
 */
export function Marquee({ names, pause }: { names: string[]; pause: string }) {
  const [paused, setPaused] = useState(false);
  const track = (copy?: boolean) => (
    <ul className="st-marquee-track" data-copy={copy || undefined}>
      {names.map((name, i) => (
        <li key={i}>
          <bdi>{name}</bdi>
        </li>
      ))}
    </ul>
  );
  return (
    <div className="st-marquee" data-paused={paused || undefined}>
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
        {paused ? <PlayIcon aria-hidden className="size-5" /> : <PauseIcon aria-hidden className="size-5" />}
      </button>
    </div>
  );
}
