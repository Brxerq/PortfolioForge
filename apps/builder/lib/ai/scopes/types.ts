import type { z } from 'zod';
import type { PortfolioConfig } from '@portfolioforge/schema';

/**
 * Which part of the config a request is about. `part` is the design part picked in the preview, if any.
 * `full` widens the value: a section's layout and title beside its content, the look with `decor` and `chrome`.
 * Without it the value is what it was in Wave 1, so skills and older callers keep their shape.
 */
export type Target = {
  sectionId?: string;
  part?: string;
  full?: boolean;
  /**
   * One item of the section's list (its index), picked in the preview (`data-pf-item`). Only that item is sent and
   * changed; for skills, every item of the picked item's group. `itemId` pins it by id where the item has one, so a
   * reorder while the request runs still finds it.
   */
  item?: number;
  itemId?: string;
  /** Skills: the picked group's name, pinned at Send, so the reply and Accept read the same group. */
  group?: string;
};

/**
 * What one AI request may read and change. Only the scope's value is sent, the reply is checked with the
 * scope's schema, and only that value is written back. One file in this folder is one scope; `index.ts`
 * lists them.
 */
export type Scope = {
  id: string;
  /** Shown to the person and put in the prompt. */
  label: string;
  /**
   * The top-level config key a skill on this scope may change. `write` stays inside it, except the look scope
   * with `full`, which also writes `decor` and `chrome`.
   */
  root: 'profile' | 'site' | 'look' | 'sections';
  /** The zod schema of the value, or null when the target is not there (a removed section). */
  schema(config: PortfolioConfig, target: Target): z.ZodType | null;
  read(config: PortfolioConfig, target: Target): unknown;
  /** What the part is for and the choices the schema cannot show, for the prompt. */
  guide?(config: PortfolioConfig, target: Target): string;
  /** A new config with the value in place. The value has passed `schema`. */
  write(config: PortfolioConfig, target: Target, value: unknown): PortfolioConfig;
};
