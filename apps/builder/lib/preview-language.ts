import { useSyncExternalStore } from 'react';

// Which language the preview shows: null for the main one, else a tag of config.translations. Kept for this
// visit only. The Languages block sets it, and so does a press on the page's own language switch in the preview.
let current: string | null = null;
const listeners = new Set<() => void>();

export const previewLanguage = () => current;

export function setPreviewLanguage(tag: string | null) {
  if (tag === current) return;
  current = tag;
  for (const l of listeners) l();
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

export const usePreviewLanguage = () => useSyncExternalStore(subscribe, previewLanguage, () => null);
