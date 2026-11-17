import type { Chrome } from '@portfolioforge/schema';
import type { ShellProps } from './types';

type NavSection = ShellProps['sections'][number];

/**
 * The sections a shell's nav links to. `chrome.navSections` unset: the shell's own pick (`fallback`). Set: those ids in
 * that order; an id the page does not show (unknown or disabled) is skipped. When every picked id is skipped (the
 * sections were deleted or hidden), the shell's own pick again, so the nav is not left empty. `[]` gives none.
 */
export function navSections(sections: NavSection[], chrome: Chrome, fallback: NavSection[]): NavSection[] {
  const ids = chrome.navSections;
  if (!ids) return fallback;
  const byId = new Map(sections.map((s) => [s.id, s]));
  const shown = ids.flatMap((id) => byId.get(id) ?? []);
  return ids.length && !shown.length ? fallback : shown;
}
