import type { z } from 'zod';
import type { PortfolioConfig } from '@portfolioforge/schema';

/** Which part of the config a request is about. `part` is the design part picked in the preview, if any. */
export type Target = { sectionId?: string; part?: string };

/**
 * What one AI request may read and change. Only the scope's value is sent, the reply is checked with the
 * scope's schema, and only that value is written back. One file in this folder is one scope; `index.ts`
 * lists them.
 */
export type Scope = {
  id: string;
  /** Shown to the person and put in the prompt. */
  label: string;
  /** The top-level config key the scope writes inside. Nothing outside it may change. */
  root: 'profile' | 'site' | 'look' | 'sections';
  /** The zod schema of the value, or null when the target is not there (a removed section). */
  schema(config: PortfolioConfig, target: Target): z.ZodType | null;
  read(config: PortfolioConfig, target: Target): unknown;
  /** A new config with the value in place. The value has passed `schema`. */
  write(config: PortfolioConfig, target: Target, value: unknown): PortfolioConfig;
};
