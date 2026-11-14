import { type RefObject, useEffect, useRef } from 'react';

/**
 * Game keys work while the focus is anywhere in the game (`.pf-game`), not only on the field: on Pause, on Sound,
 * on a touch button. A focused button keeps Enter and Space for itself. Leaving the game lets go of held keys.
 */
export function useGameKeys(
  inside: RefObject<HTMLElement | null>,
  onKey: (e: KeyboardEvent, down: boolean) => void,
  letGo: () => void
) {
  const latest = useRef({ onKey, letGo });
  latest.current = { onKey, letGo };
  useEffect(() => {
    const region = inside.current?.closest<HTMLElement>('.pf-game');
    if (!region) return;
    const handle = (down: boolean) => (e: KeyboardEvent) => {
      const own = e.target instanceof Element && e.target.closest('button, a, input, select, textarea');
      if (own && (e.key === 'Enter' || e.key === ' ')) return;
      latest.current.onKey(e, down);
    };
    const down = handle(true);
    const up = handle(false);
    const out = (e: FocusEvent) => {
      if (!(e.relatedTarget instanceof Node && region.contains(e.relatedTarget))) latest.current.letGo();
    };
    region.addEventListener('keydown', down);
    region.addEventListener('keyup', up);
    region.addEventListener('focusout', out);
    return () => {
      region.removeEventListener('keydown', down);
      region.removeEventListener('keyup', up);
      region.removeEventListener('focusout', out);
    };
  }, [inside]);
}
