import type { TokenExempt } from '../types';

/** Raw values Midnight's own files may use; everything else is a token (`themes.test.ts`). */
export const exempt: TokenExempt[] = [
  { file: 'forge.css', value: 'rgb(0 0 0 / 0.6)', reason: 'stage vignette: black in every palette and mode' }
];
