import { Look, type PortfolioConfig } from '@portfolioforge/schema';
import type { Scope } from './types';

/** The look: theme, palette, mode, corners, spacing, style parts. */
export const look: Scope = {
  id: 'look',
  label: 'the look',
  root: 'look',
  schema: () => Look,
  read: (config) => config.look,
  write: (config, _target, value) => ({ ...config, look: value as PortfolioConfig['look'] })
};
