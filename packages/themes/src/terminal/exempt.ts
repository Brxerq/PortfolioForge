import type { TokenExempt } from '../types';

/** Raw values Terminal's own files may use; everything else is a token (`themes.test.ts`). */
export const exempt: TokenExempt[] = [
  { file: 'terminal.css', value: 'rgb(0 0 0 / 0.5)', reason: 'scanline shade: black in every palette and mode' },
  { file: 'terminal.css', value: 'rgb(0 0 0 / 0.9)', reason: 'tube vignette: black in every palette and mode' }
];
