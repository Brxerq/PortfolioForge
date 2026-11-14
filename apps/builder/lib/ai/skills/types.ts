import type { PortfolioConfig } from '@portfolioforge/schema';
import type { ScopeId } from '../scopes';
import type { Ask } from '../types';

/**
 * One ready-made change a person can run with a button. It returns the config it proposes; `runSkill`
 * (`propose.ts`) checks it and shows it as a proposal, so nothing changes before Accept. One file in this
 * folder is one skill; `index.ts` lists them.
 */
export type Skill = {
  id: string;
  /** The button text. */
  label: string;
  /** The scope it may change. A change outside it is refused. */
  scope: ScopeId;
  /** True when it calls `ask`: the screen must then name the provider and what is sent before the press. */
  needsAi: boolean;
  /** For a skill that needs AI: what is sent, for the line "This sends ... to <provider>". */
  sends?: string;
  /** The proposed config. Throw an Error with a message for the person when it cannot be made. */
  run(config: PortfolioConfig, ask: Ask, signal?: AbortSignal): Promise<PortfolioConfig>;
};
