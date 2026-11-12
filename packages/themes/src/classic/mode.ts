'use client';
import { useEffect, useSyncExternalStore } from 'react';

const DARK_QUERY = '(prefers-color-scheme: dark)';

/**
 * The engine marks light or dark with data-mode on <html> (none means "follow the system").
 * The Classic styles and Tailwind's dark: classes key on a `dark` class. This keeps the class in step.
 */
export function syncDark() {
  const root = document.documentElement;
  const mode = root.getAttribute('data-mode');
  root.classList.toggle('dark', mode ? mode === 'dark' : window.matchMedia(DARK_QUERY).matches);
}

/** A visitor's own choice. The engine's pre-paint script reads `pf-mode` on the next visit. */
export function setMode(next: 'light' | 'dark') {
  document.documentElement.setAttribute('data-mode', next);
  try {
    localStorage.setItem('pf-mode', next);
  } catch {
    // storage is blocked: the choice lasts for this visit
  }
  syncDark();
}

function subscribe(change: () => void) {
  const mo = new MutationObserver(change);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  return () => mo.disconnect();
}
/** True when the page is dark. False on the server and during hydration, so the first render matches. */
export const useDark = () =>
  useSyncExternalStore(
    subscribe,
    () => document.documentElement.classList.contains('dark'),
    () => false
  );

/** Keeps the `dark` class right when the system setting or data-mode changes (the builder preview sets data-mode late). */
export function useSyncDark() {
  useEffect(() => {
    syncDark();
    const query = window.matchMedia(DARK_QUERY);
    query.addEventListener('change', syncDark);
    const mo = new MutationObserver(syncDark);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] });
    return () => {
      query.removeEventListener('change', syncDark);
      mo.disconnect();
    };
  }, []);
}
