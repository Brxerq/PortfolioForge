'use client';
import { useStrings } from './strings';
import type { MouseEvent } from 'react';
import { setMode, useDark } from './mode';
import { modeSwitch } from './lens-switch';

export const ColorModeSwitcher = () => {
  // False on the server and during hydration, so the first render matches.
  const isDark = useDark();
  const strings = useStrings();

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    const button = event.currentTarget.getBoundingClientRect();
    const next = isDark ? 'light' : 'dark';
    void modeSwitch(() => setMode(next), { x: button.left + button.width / 2, y: button.top + button.height / 2 });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      data-mode-toggle
      className="inline-flex cursor-pointer items-center text-xl"
      aria-label={isDark ? strings.toLight : strings.toDark}
    >
      {isDark ? (
        '🌤'
      ) : (
        <svg viewBox="0 0 24 24" className="size-[1em]" aria-hidden="true">
          <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" fill="var(--colors-accent-400)" />
          <path
            d="m16 3 .8 2.2L19 6l-2.2.8L16 9l-.8-2.2L13 6l2.2-.8Zm4.5 5 .4 1.1 1.1.4-1.1.4-.4 1.1-.4-1.1-1.1-.4 1.1-.4Z"
            fill="var(--info)"
          />
        </svg>
      )}
    </button>
  );
};
