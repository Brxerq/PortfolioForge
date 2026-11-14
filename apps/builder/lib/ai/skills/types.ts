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

// The facts guard lives here because every other file in this folder must be a skill (schema.test.ts).

/** Links (https, mailto, tel), email addresses and digit runs: the facts a reply must not make up. */
const FACT = /(?:https?:\/\/|mailto:|tel:)[^\s)\]"'<>]+|[\w.+-]+@[\w-]+(?:\.[\w-]+)+|\d+/gi;
const factsIn = (text: string) => (text.match(FACT) ?? []).map((f) => f.replace(/[.,;:!?]+$/, '').toLowerCase());
const LINK = /^(https?:|mailto:|tel:)/;

/**
 * Throws when the reply for `field` holds a link, email or number that is not in `sent` (the text sent for that
 * field), or, with `keepLinks`, drops a link `sent` has. The prompt asks for no new facts; this makes sure.
 */
export function guardFacts(field: string, sent: string, reply: string, keepLinks = false) {
  const had = new Set(factsIn(sent));
  const got = new Set(factsIn(reply));
  const added = [...got].find((f) => !had.has(f));
  if (added) throw new Error(`This reply cannot be used. ${field}: "${added}" is not in what you wrote.`);
  const dropped = keepLinks && [...had].find((f) => LINK.test(f) && !got.has(f));
  if (dropped) throw new Error(`This reply cannot be used. ${field}: it drops the link "${dropped}".`);
}
