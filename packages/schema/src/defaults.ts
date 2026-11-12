import type { Chrome, Decor, Look } from './config';

export const defaultLook: Look = {
  theme: 'classic',
  mode: 'system',
  palette: 'default',
  fonts: 'default',
  radius: 'soft',
  density: 'comfortable',
  width: 'standard',
  motion: 'subtle'
};

/** "Safe mode": every decoration off. */
export const safeDecor: Decor = {
  frame: { variant: 'none', intensity: 50, color: 'border' },
  grid: { variant: 'none', size: 32, intensity: 50, color: 'border' },
  rulers: { variant: 'none', unit: 'px', intensity: 50, color: 'border' },
  texture: { variant: 'none', intensity: 50 },
  nodes: { variant: 'none', intensity: 50, color: 'accent' },
  pointer: { variant: 'none', intensity: 50 },
  background: { variant: 'flat', blur: 0, dim: 0, intensity: 50 }
};

export const defaultChrome: Chrome = { nav: 'top', footer: 'line', dock: 'none', separator: 'line' };
