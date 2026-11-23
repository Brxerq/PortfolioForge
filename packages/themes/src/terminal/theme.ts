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
  // The scan lines (decor.texture) are on, as on the author's page; the window frame and the line gutter are there when
  // picked. The dock is the small terminal of very wide screens.
  // The links and the scheme switch sit in the hero (themed/terminal/hero.tsx): no separator before the socials.
  joined: ['socials'],
  defaults: {
    look: { mode: 'dark', radius: 'sharp', density: 'comfortable', width: 'standard' },
    decor: {
      frame: { variant: 'none', intensity: 50, color: 'accent' },
      rulers: { variant: 'none', unit: 'px', intensity: 50, color: 'border' },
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
  Divider: BlankLine,
  // Round, soft and glowing shapes that fight its sharp mono screen.
  hide: { avatar: ['hexagon', 'blob'], tag: ['pill'], card: ['glass'], background: ['aurora', 'horizon'] }
};
