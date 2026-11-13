import type { PortfolioConfig } from '@portfolioforge/schema';

type Look = PortfolioConfig['look'];
type Grid = PortfolioConfig['decor']['grid'];
type Chrome = PortfolioConfig['chrome'];

/** A ready-made look: sets every part at once. Content is never touched. */
export type Preset = {
  id: string;
  label: string;
  look: Partial<Omit<Look, 'theme'>>;
  grid: Partial<Grid>;
  chrome: Partial<Chrome>;
  pointer?: PortfolioConfig['decor']['pointer']['variant'];
};

export const PRESETS: Preset[] = [
  {
    id: 'original',
    label: 'Original',
    look: {
      palette: 'default',
      fonts: 'default',
      style: {}
    },
    grid: { variant: 'none' },
    chrome: { separator: 'hatch' }
  },
  {
    id: 'blueprint',
    label: 'Blueprint',
    look: {
      palette: 'nord',
      fonts: 'mono',
      style: {
        avatar: 'square',
        avatarRing: 'dashed',
        button: 'outline',
        buttonHover: 'glow',
        iconHover: 'spin',
        card: 'bordered',
        tag: 'outline',
        title: 'bar',
        entrance: 'slide',
        canvas: 'particles'
      }
    },
    grid: { variant: 'lines', size: 24, intensity: 40 },
    chrome: { separator: 'ruler' }
  },
  {
    id: 'soft',
    label: 'Soft',
    look: {
      palette: 'rosepine',
      fonts: 'grotesk',
      style: {
        avatar: 'blob',
        avatarRing: 'glow',
        button: 'soft',
        buttonHover: 'grow',
        iconHover: 'pop',
        card: 'shadow',
        tag: 'pill',
        title: 'plain',
        entrance: 'zoom',
        canvas: 'waves'
      }
    },
    grid: { variant: 'none' },
    chrome: { separator: 'none' }
  },
  {
    id: 'bold',
    label: 'Bold',
    look: {
      palette: 'flexoki',
      fonts: 'grotesk',
      style: {
        avatar: 'square',
        avatarRing: 'solid',
        button: 'brutal',
        buttonHover: 'lift',
        iconHover: 'wiggle',
        card: 'bordered',
        tag: 'solid',
        title: 'highlight',
        entrance: 'none'
      }
    },
    grid: { variant: 'dots', size: 32, intensity: 50 },
    chrome: { separator: 'line' }
  },
  {
    id: 'paper',
    label: 'Paper',
    look: {
      palette: 'catppuccin',
      fonts: 'serif',
      style: {
        avatar: 'rounded',
        avatarRing: 'none',
        button: 'solid',
        buttonHover: 'none',
        iconHover: 'bounce',
        card: 'plain',
        tag: 'plain',
        title: 'underline',
        entrance: 'blur'
      }
    },
    grid: { variant: 'none' },
    chrome: { separator: 'dotted' }
  }
];

/**
 * Every part a preset owns starts from the Original look, so nothing from the last preset or a hand edit stays.
 * Mode, width, content and pictures are the user's and are kept.
 */
export function applyPreset(c: PortfolioConfig, p: Preset): PortfolioConfig {
  return {
    ...c,
    look: { ...c.look, radius: 'soft', density: 'comfortable', motion: 'subtle', ...p.look, style: p.look.style ?? {} },
    decor: {
      ...c.decor,
      grid: { ...c.decor.grid, variant: 'none', ...p.grid },
      pointer: { ...c.decor.pointer, variant: p.pointer ?? 'none' }
    },
    chrome: { ...c.chrome, separator: 'hatch', ...p.chrome }
  };
}
