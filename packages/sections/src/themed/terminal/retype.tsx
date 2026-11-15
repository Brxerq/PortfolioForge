'use client';
import { useEffect, useState } from 'react';

const HOLD = 3200;
const STEP = 45;

/** Motion on (look.motion not none, no reduced-motion ask) and lively: the line is erased and typed again. */
const motion = () => {
  const html = document.documentElement;
  if (html.dataset.motion === 'none' || matchMedia('(prefers-reduced-motion: reduce)').matches) return 'none';
  return html.dataset.motion === 'lively' ? 'lively' : 'subtle';
};

/**
 * The headlines one at a time, as a prompt prints them: lively erases and types each one again, subtle swaps them
 * whole. With motion off only the first shows. It stops after one round, on the first one, and at once on any key,
 * press or scroll: the visitor's first move is the pause (WCAG 2.2.2). The text
 * shown is not read aloud: `label` is.
 */
export function Retype({ lines, label }: { lines: string[]; label: string }) {
  const [text, setText] = useState(lines[0] ?? '');
  const key = lines.join('\n');
  useEffect(() => {
    const all = key.split('\n');
    setText(all[0] ?? '');
    const kind = motion();
    if (kind === 'none' || all.length < 2) return;
    let stop = false;
    let timer = 0;
    const halt = () => {
      if (stop) return;
      stop = true;
      window.clearTimeout(timer);
      setText(all[0] ?? '');
    };
    const moves = ['keydown', 'pointerdown', 'wheel', 'touchstart'] as const;
    for (const m of moves) window.addEventListener(m, halt, { once: true, passive: true });
    const wait = (ms: number) => new Promise<void>((done) => (timer = window.setTimeout(done, ms)));
    void (async () => {
      for (let n = 1; n <= all.length && !stop; n++) {
        await wait(HOLD);
        const from = all[(n - 1) % all.length]!;
        const to = all[n % all.length]!;
        if (kind === 'lively') {
          for (let i = from.length; i >= 0 && !stop; i -= 2) {
            setText(from.slice(0, i));
            await wait(STEP / 2);
          }
          for (let i = 0; i <= to.length && !stop; i++) {
            setText(to.slice(0, i));
            await wait(STEP);
          }
        }
        if (!stop) setText(to);
      }
    })();
    return () => {
      stop = true;
      window.clearTimeout(timer);
      for (const m of moves) window.removeEventListener(m, halt);
    };
  }, [key]);
  return (
    <p className="term-headline" dir="auto">
      <span className="sr-only">{label}</span>
      <span aria-hidden>{text}</span>
      <span className="term-cursor" aria-hidden />
    </p>
  );
}
