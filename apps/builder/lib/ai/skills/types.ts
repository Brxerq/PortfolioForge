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

/**
 * Links (https, mailto, tel), email addresses, bare domains (`www.example.org`, `example.org/x`) and digit runs in
 * any script: the facts a reply must not make up. A word like `Node.js` counts as a domain, so it passes only when
 * the text sent had it too.
 */
const FACT =
  /(?:https?:\/\/|mailto:|tel:)[^\s)\]"'<>]+|[\w.+-]+@[\w-]+(?:\.[\w-]+)+|(?:www\.)?[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}(?:[/?#][^\s)\]"'<>]*)?|\p{Nd}+/giu;
/** The value 0-9 of a decimal digit: Unicode puts each script's digits 0 to 9 in a row. */
function digitValue(d: string) {
  const cp = d.codePointAt(0)!;
  let n = 0;
  while (/\p{Nd}/u.test(String.fromCodePoint(cp - n - 1))) n++;
  return String(n % 10);
}
/**
 * The matches of FACT, but a bare domain whose last label is not all lowercase ("works.Great", a full stop with no
 * space) is a sentence break: only what is before that dot is read again.
 */
const rawFacts = (text: string): string[] =>
  (text.match(FACT) ?? []).flatMap((f) => {
    const host = f.split(/[/?#]/)[0]!;
    if (/^(?:https?:|mailto:|tel:)/i.test(f) || f.includes('@') || !host.includes('.')) return [f];
    return /^[a-z]+$/.test(host.slice(host.lastIndexOf('.') + 1))
      ? [f]
      : rawFacts(host.slice(0, host.lastIndexOf('.')));
  });
/** NFKC first, so fullwidth and superscript forms are caught; then digits by value, and only scheme and host lowercased. */
const factsIn = (text: string) =>
  rawFacts(text.normalize('NFKC')).map((f) =>
    f
      .replace(/[.,;:!?]+$/, '')
      .replace(/\p{Nd}/gu, digitValue)
      .replace(/^(?:[a-z][\w+.-]*:\/\/)?[^/?#]*/i, (host) => host.toLowerCase())
  );
const LINK = /^(https?:|mailto:|tel:)/;

/**
 * Throws when the reply for `field` holds a link, email or number that is not in `sent` (the text sent for that
 * field), or, with `keepLinks`, drops a link `sent` has. The prompt asks for no new facts; this makes sure.
 */
export function guardFacts(field: string, sent: string, reply: string, keepLinks = false) {
  // shortcut: facts are a set, so a number moved to another place ("10 years, 5 clients") is not caught, pair each number with its words if that is ever needed.
  const had = new Set(factsIn(sent));
  const got = new Set(factsIn(reply));
  const added = [...got].find((f) => !had.has(f));
  if (added) throw new Error(`This reply cannot be used. ${field}: "${added}" is not in what you wrote.`);
  const dropped = keepLinks && [...had].find((f) => LINK.test(f) && !got.has(f));
  if (dropped) throw new Error(`This reply cannot be used. ${field}: it drops the link "${dropped}".`);
}
