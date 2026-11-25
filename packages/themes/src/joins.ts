import type { SectionKind } from '@portfolioforge/schema';

/**
 * Sections a theme draws as part of the section before them, as its reference: a kind, and the kind it joins. A
 * joined section keeps its heading for screen readers but takes no number, letter or nav link of its own.
 */
export type Joins = Partial<Record<SectionKind, SectionKind>>;

/** Studio: the countries tally under Live sites, the AI demos shelf in the Lab with Open source. */
export const STUDIO_JOINS: Joins = { clients: 'projects', showcase: 'open-source' };
/** Paper: the AI demos in the Classifieds with Open source. */
export const PAPER_JOINS: Joins = { showcase: 'open-source' };

/** True when the section at `i` joins the one before it. */
export const joinsPrevious = (rule: Joins, all: readonly { kind: SectionKind }[], i: number) =>
  i > 0 && rule[all[i]!.kind] !== undefined && rule[all[i]!.kind] === all[i - 1]!.kind;

/** True when the section after `i` joins it. */
export const joinedByNext = (rule: Joins, all: readonly { kind: SectionKind }[], i: number) =>
  i >= 0 && i + 1 < all.length && joinsPrevious(rule, all, i + 1);
