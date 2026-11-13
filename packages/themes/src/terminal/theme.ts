import { paletteCss } from '../classic/palettes';
import { contractTokens, customClassicPalette } from '../classic/theme';
import type { Theme } from '../types';
import { inkCss, TERMINAL_PALETTES } from './palettes';
import { PromptDivider, TerminalShell } from './shell';

/** A terminal on a desktop: mono type, a prompt for a nav, phosphor colours and a faint tube. */
export const terminal: Theme = {
  id: 'terminal',
  label: 'Terminal',
  palettes: TERMINAL_PALETTES.map((p) => ({
    id: p.id,
    label: p.name,
    light: contractTokens(p, 'light'),
    dark: contractTokens(p, 'dark')
  })) as Theme['palettes'],
  // Both self-hosted already (classic/fonts.ts).
  fonts: [
    { id: 'default', label: 'JetBrains Mono' },
    { id: 'cascadia', label: 'Cascadia Code' }
  ],
  defaults: {
    look: { mode: 'dark', radius: 'sharp', density: 'comfortable', width: 'standard' },
    decor: { frame: { variant: 'none', intensity: 50, color: 'accent' } },
    chrome: { separator: 'hatch', footer: 'line', dock: 'themed' }
  },
  // Every scheme's rules, so a visitor can switch without a reload.
  css: TERMINAL_PALETTES.map((p) => paletteCss(p) + inkCss(p.id)).join(''),
  customPalette: (base, accent) => {
    const p = customClassicPalette(base, accent);
    return {
      palette: { id: 'custom', label: p.name, light: contractTokens(p, 'light'), dark: contractTokens(p, 'dark') },
      css: paletteCss(p)
    };
  },
  Shell: TerminalShell,
  Divider: PromptDivider,
  joined: ['about', 'activity']
};
