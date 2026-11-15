import { paletteCss } from '../classic/palettes';
import { contractTokens, customClassicPalette } from '../classic/theme';
import type { Theme } from '../types';
import { inkCss, TERMINAL_PALETTES } from './palettes';
import { BlankLine, TerminalShell } from './shell';

/**
 * One terminal window: a prompt line for a nav, each section a command and its output, a status bar at the foot,
 * mono type, phosphor colours and a faint tube. Its own choices: look.themeOptions.terminal (prompt, cursor).
 */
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
  // The window frame (decor.frame), the line gutter (decor.rulers left) and the tube (decor.texture scanlines) are on;
  // the dock is the status bar.
  defaults: {
    look: { mode: 'dark', radius: 'sharp', density: 'comfortable', width: 'standard' },
    decor: {
      frame: { variant: 'outline', intensity: 50, color: 'accent' },
      rulers: { variant: 'left', unit: 'px', intensity: 50, color: 'border' },
      texture: { variant: 'scanlines', intensity: 30 }
    },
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
  Divider: BlankLine
};
