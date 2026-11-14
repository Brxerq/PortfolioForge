import { z } from 'zod';
import { Chrome, Decor, Look, type PortfolioConfig } from '@portfolioforge/schema';
import type { Scope } from './types';

/** With `target.full`: the look, the decorations (frame, grid, rulers, texture, pointer, background) and the chrome. */
const Design = z.strictObject({ look: Look, decor: Decor, chrome: Chrome });
type Design = z.infer<typeof Design>;

/** The look: theme, palette, mode, corners, spacing, style parts; with `full` also `decor` and `chrome`. */
export const look: Scope = {
  id: 'look',
  label: 'the look',
  root: 'look',
  schema: (_config, { full }) => (full ? Design : Look),
  read: (config, { full }) => (full ? { look: config.look, decor: config.decor, chrome: config.chrome } : config.look),
  write: (config, { full }, value) => {
    if (!full) return { ...config, look: value as PortfolioConfig['look'] };
    const { look, decor, chrome } = value as Design;
    return { ...config, look, decor, chrome };
  }
};
