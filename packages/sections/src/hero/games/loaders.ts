import type { ComponentType } from 'react';
import type { GameId } from '@portfolioforge/schema';
import type { GameProps } from './registry';

/**
 * Each game's module, loaded on the first Play. Imported only by frame.tsx ('use client'): an import() of a
 * 'use client' game from the server graph (registry.ts is read by the server hero) would make it a client
 * reference, and Next would then ship every game's code and art with the page.
 */
export const LOAD: Record<GameId, () => Promise<{ default: ComponentType<GameProps> }>> = {
  pairs: () => import('./pairs'),
  football: () => import('./football/game'),
  volleyball: () => import('./volleyball/game'),
  cricket: () => import('./cricket/game'),
  runner: () => import('./runner/game'),
  fold: () => import('./fold/game'),
  blocks: () => import('./blocks/game'),
  anvil: () => import('./anvil/game'),
  snake: () => import('./snake/game')
};
