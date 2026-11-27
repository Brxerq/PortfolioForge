'use client';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { PauseIcon, PlayIcon } from 'lucide-react';
import { Tag } from '../classic/kit';

/**
 * A strip of words on the ink (studio.css): the hero's headlines, a skill group's names, the footer's name. With
 * `run` (themeOptions.studio.marquee) it moves, only while motion is allowed; else it is a still row of the same
 * words. The first set is read out once; the loop's copies are hidden from screen readers. A pointer on the words
 * holds it; the button stops it until pressed again (WCAG 2.2.2), and focus never holds it, so Play always plays.
 */
export function Strip({
  items,
  run,
  pause,
  reverse,
  hidden,
  tags,
  labelledBy,
  className,
  item,
  drawn
}: {
  items: string[];
  run: boolean;
  pause: string;
  /** Runs the other way (studio.css flips both for a right-to-left page). */
  reverse?: boolean;
  /** Decoration only: the words are on the page elsewhere. */
  hidden?: boolean;
  /** Each word in the kit's tag, so look.style.tag reaches it. */
  tags?: boolean;
  labelledBy?: string;
  className?: string;
  /** Marks each word of the set read out with data-pf-item (its index): the section's list items, for Edit with AI. */
  item?: boolean;
  /** What to draw for each word (its marks), when not the word itself; the words still size the loop. */
  drawn?: ReactNode[];
}) {
  const [paused, setPaused] = useState(false);
  // Enough words for one set to be wider than a wide screen, so the loop never shows a gap.
  const chars = items.reduce((n, s) => n + [...s].length + 3, 0);
  const sets = run ? Math.max(1, Math.ceil(90 / Math.max(chars, 1))) : 1;
  const word = (s: string, i: number) =>
    tags ? (
      <Tag>
        <bdi>{drawn?.[i] ?? s}</bdi>
      </Tag>
    ) : (
      <bdi>{drawn?.[i] ?? s}</bdi>
    );
  const track = (copy: boolean) => (
    <ul
      className="st-strip-track"
      role="list"
      data-copy={copy || undefined}
      aria-hidden={copy || undefined}
      aria-labelledby={copy ? undefined : labelledBy}
    >
      {Array.from({ length: sets }, (_, k) =>
        items.map((s, i) => (
          <li
            key={`${k}-${i}`}
            data-pf-item={item && !copy && k === 0 ? i : undefined}
            data-fill={(!copy && k > 0) || undefined}
            aria-hidden={(!copy && k > 0) || undefined}
          >
            {word(s, i)}
          </li>
        ))
      )}
    </ul>
  );
  const base = className ? `st-strip ${className}` : 'st-strip';
  if (!run)
    return (
      <div className={base}>
        <div className="st-strip-row" aria-hidden={hidden || undefined}>
          {track(false)}
        </div>
      </div>
    );
  return (
    <div
      className={`${base} st-marquee`}
      data-reverse={reverse || undefined}
      data-paused={paused || undefined}
      // 8s a word: the row moves by one track, `sets` copies of the words.
      style={{ '--st-run': `${sets * items.length * 8}s` } as CSSProperties}
    >
      <div className="st-strip-row st-marquee-row" aria-hidden={hidden || undefined}>
        {track(false)}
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
