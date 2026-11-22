import type { TokenExempt } from '../types';

const shadow = 'shadow or gloss: black or white light in every palette and mode';
const mask = 'mask: only its alpha counts, never shown as a colour';
const dock =
  'the scoreboard dock is a fixed px object (276px wide, 13px flap cells); rem type would outgrow its cells on the desktop root size';

/**
 * Raw values Classic's own files may use; everything else is a token (`themes.test.ts`). `classic.css`'s `:root` and
 * `.dark` blocks define the tokens themselves, so the test skips them.
 */
export const exempt: TokenExempt[] = [
  // classic.css, outside the token blocks.
  {
    file: 'classic.css',
    value: '#fff',
    reason: 'white: gloss highlights, and text on the shaded project screenshot, in every palette and mode'
  },
  { file: 'classic.css', value: '#000', reason: mask },
  ...[
    'rgb(255 255 255 / 0.8)',
    'rgb(15 20 40 / 0.08)',
    'rgb(255 255 255 / 0.08)',
    'rgb(0 0 0 / 0.7)',
    'rgb(15 20 40 / 0.07)',
    'rgb(255 255 255 / 0.14)',
    'rgb(255 255 255 / 0.85)',
    'rgb(255 255 255 / 0.28)',
    'rgb(0 0 0 / 0.86)',
    'rgb(0 0 0 / 0.62)',
    'rgb(0 0 0 / 0.16)',
    'rgb(0 0 0 / 0.45)',
    'rgb(0 0 0 / 0.9)'
  ].map((value) => ({ file: 'classic.css', value, reason: shadow })),
  ...['rgb(255 255 255 / 0.2)', 'rgb(5 8 18 / 0.96)', 'rgb(5 8 18 / 0.86)', 'rgb(5 8 18 / 0)'].map((value) => ({
    file: 'classic.css',
    value,
    reason: 'project screenshot overlay: white text on a dark shade over a picture, in every palette and mode'
  })),
  // The scoreboard dock.
  { file: 'scoreboard-dock.module.css', value: '#000', reason: shadow },
  ...['rgb(0 0 0 / 0.45)', 'rgb(255 255 255 / 0.12)', 'rgb(0 0 0 / 0.3)'].map((value) => ({
    file: 'scoreboard-dock.module.css',
    value,
    reason: shadow
  })),
  ...['font-size: 10px', 'font-size: 13px', 'font-size: 9px'].map((value) => ({
    file: 'scoreboard-dock.module.css',
    value,
    reason: dock
  })),
  ...['#fff', '#000', 'rgb(0 0 0 / 0.65)', 'rgb(0 0 0 / 0.45)'].map((value) => ({
    file: 'scoreboard-dock.tsx',
    value,
    reason: shadow
  })),
  // Colours read at run time from tokens or pictures, written back as rgb().
  {
    file: 'canvas-fx.tsx',
    value: 'rgb(120 140 255)',
    reason: 'fallback for a token probe that reads nothing (no styles yet)'
  },
  { file: 'globe.tsx', value: '#000', reason: 'fallback for a token that reads empty' },
  ...["rgb(${HOME.join(',')})", "rgb(${CLIENT.join(',')})"].map((value) => ({
    file: 'globe.tsx',
    value,
    reason: 'the --info and --link-color tokens, read at run time and written as rgb()'
  })),
  { file: 'pixel-avatar.tsx', value: '#000', reason: mask },
  ...['rgb(${hCol[i * 4]},${hCol[i * 4 + 1]},${hCol[i * 4 + 2]})', 'rgb(${data[i]},${data[i + 1]},${data[i + 2]})'].map(
    (value) => ({ file: 'pixel-avatar.tsx', value, reason: "the person's picture's own pixel colours" })
  ),
  // The default palette's swatch.
  ...['#fcfcfe', '#070a14', '#2e5ce6', '#5b84f7', '#e8930c'].map((value) => ({
    file: 'palette-switch.tsx',
    value,
    reason: "the default palette's swatch: the same colours as classic.css's :root and .dark tokens"
  })),
  { file: 'palette-switch.tsx', value: 'rgb(128 128 128 / 0.45)', reason: 'swatch rim: grey on every page colour' },
  // command-menu.tsx is being changed in another branch; these go when that lands.
  ...['text-[10px]', 'bg-black/40'].map((value) => ({
    file: 'command-menu.tsx',
    value,
    reason: 'being changed in another branch'
  }))
];
