import type { z } from 'zod';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { proposeValue } from '../propose';
import type { Ask } from '../types';

/**
 * A skill's AI step: asks for a value that fits `schema` (zod, then `check()`, as every AI change) and returns
 * the config with it put in by `apply`. A refused reply, a provider failure or a Cancel throws its message, so
 * `runSkill` shows it.
 */
export async function askFor<T>(input: {
  config: PortfolioConfig;
  schema: z.ZodType<T>;
  system: string;
  user: string;
  apply: (config: PortfolioConfig, value: T) => PortfolioConfig;
  ask: Ask;
  signal?: AbortSignal;
}): Promise<PortfolioConfig> {
  const r = await proposeValue(input);
  if (!r.ok) throw new Error(r.message);
  return r.proposal.proposed;
}
