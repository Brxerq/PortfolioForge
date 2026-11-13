import type { z } from 'zod';
import type { Issue, PortfolioConfig } from '@portfolioforge/schema';
import { check } from '../check';
import { toJson } from '../json-schema';
import { dropNulls } from './schema';
import { scopes, type Scope, type ScopeId, type Target } from './scopes';
import type { Skill } from './skills/types';
import { INSTRUCTION_MAX, RULES, type Ask } from './types';

// The one path every AI change takes: ask, check the reply, show it as a proposal, and on Accept put it
// into the config as it is then, in one step.

/**
 * A change that waits for Accept or Reject. `base` is the config when it was asked for, `proposed` is the
 * same config with the change. With `scope`, only that scope's value is taken from it.
 */
export type Proposal = {
  base: PortfolioConfig;
  proposed: PortfolioConfig;
  scope?: { id: ScopeId; target: Target };
};
export type Proposed = { ok: true; proposal: Proposal } | { ok: false; message: string; cancelled?: boolean };

const fail = (message: string) => ({ ok: false as const, message });
const CHANGED = 'Your portfolio changed here after you asked. Send again.';
const refused = (i: Issue) => fail(`This reply cannot be used. ${i.path}: ${i.message}`);

/** The problems `after` has that `before` did not have: the only ones a change is blamed for. */
// shortcut: `check` stops at the schema stage, so while the config has a schema problem a new render problem
// (a picture that is not there) is not seen here; Save still refuses it. Upgrade if `check` reports both stages.
export function newIssues(before: PortfolioConfig, after: unknown): Issue[] {
  const old = new Set(check(before).issues.map((i) => `${i.path}\n${i.message}`));
  return check(after).issues.filter((i) => !old.has(`${i.path}\n${i.message}`));
}

/** A proposal from a config a change produced, refused when the change brings a new problem. */
export function proposalFrom(base: PortfolioConfig, proposed: PortfolioConfig, scope?: Proposal['scope']): Proposed {
  const issue = newIssues(base, proposed)[0];
  return issue ? refused(issue) : { ok: true, proposal: { base, proposed, scope } };
}

/**
 * Asks for a value that fits `schema` and turns it into a proposal with `apply`. The reply is checked with
 * the zod schema, then the whole config with `check`. `user` is what is sent (the data and the instruction).
 */
export async function proposeValue<T>(input: {
  config: PortfolioConfig;
  schema: z.ZodType<T>;
  system: string;
  user: string;
  apply: (config: PortfolioConfig, value: T) => PortfolioConfig;
  ask: Ask;
  signal?: AbortSignal;
  scope?: Proposal['scope'];
}): Promise<Proposed> {
  const { config, schema } = input;
  const json = toJson(schema);
  const r = await input.ask(
    { system: input.system, user: `JSON Schema of the reply:\n${JSON.stringify(json)}\n\n${input.user}`, schema: json },
    input.signal
  );
  if (!r.ok) return { ok: false, message: r.message, cancelled: r.cancelled };
  const parsed = schema.safeParse(dropNulls(r.value));
  if (!parsed.success) {
    const first = parsed.error.issues[0]!;
    return fail(`The AI reply does not fit: ${first.path.join('.') || 'reply'}: ${first.message}`);
  }
  return proposalFrom(config, input.apply(config, parsed.data), input.scope);
}

/** "Ask AI" on one scope: sends that scope's value and the instruction, and proposes the new value. */
export async function propose(input: {
  config: PortfolioConfig;
  scope: ScopeId;
  target?: Target;
  instruction: string;
  ask: Ask;
  signal?: AbortSignal;
}): Promise<Proposed> {
  const { config, target = {} } = input;
  const scope: Scope = scopes[input.scope];
  const schema = scope.schema(config, target);
  if (!schema) return fail('This part is no longer on the page.');
  const instruction = input.instruction.trim();
  if (!instruction) return fail('Say what to change first');
  if (instruction.length > INSTRUCTION_MAX) return fail(`The instruction is longer than ${INSTRUCTION_MAX} characters`);
  const part = target.part ? `\n\nThe person clicked this part of it: ${target.part}.` : '';
  return proposeValue({
    config,
    schema,
    system: `You edit ${scope.label} of a person's portfolio page.
You get its content as JSON and the person's instruction. Return the whole new content.
Change only what the instruction asks for. Keep everything else exactly as it is, including ids and pictures ("asset").
${RULES}`,
    user: `Content:\n${JSON.stringify(scope.read(config, target))}\n\nInstruction:\n${instruction}${part}`,
    apply: (c, value) => scope.write(c, target, value),
    ask: input.ask,
    signal: input.signal,
    scope: { id: input.scope, target }
  });
}

/** Runs a skill and turns what it returns into a proposal. A skill may change its own scope only. */
export async function runSkill(
  skill: Skill,
  config: PortfolioConfig,
  ask: Ask,
  signal?: AbortSignal
): Promise<Proposed> {
  let proposed: PortfolioConfig;
  try {
    proposed = await skill.run(config, ask, signal);
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : 'The skill failed.',
      cancelled: signal?.aborted
    };
  }
  const root = scopes[skill.scope].root;
  const outside = (Object.keys({ ...config, ...proposed }) as (keyof PortfolioConfig)[]).find(
    (k) => k !== root && !same(config[k], proposed[k])
  );
  if (outside) return fail(`The skill "${skill.label}" changed ${outside}, which is outside its scope.`);
  return proposalFrom(config, proposed);
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
class Conflict extends Error {}

/**
 * Three-way merge of JSON values: `next` is a change made to `base`; `current` is what `base` has become
 * since. A value only one side changed takes that side's. A value both changed differently is a conflict:
 * neither is dropped silently.
 */
export function merge3(base: unknown, current: unknown, next: unknown): unknown {
  if (same(base, next) || same(current, next)) return current;
  if (same(base, current)) return next;
  if (isObject(base) && isObject(current) && isObject(next)) {
    const out: Record<string, unknown> = {};
    for (const k of new Set([...Object.keys(current), ...Object.keys(next)])) {
      const v = merge3(base[k], current[k], next[k]);
      if (v !== undefined) out[k] = v;
    }
    return out;
  }
  if (Array.isArray(base) && Array.isArray(current) && Array.isArray(next))
    if (base.length === current.length && base.length === next.length)
      return base.map((b, i) => merge3(b, current[i], next[i]));
  throw new Conflict();
}

/**
 * The proposal put onto the config as it is now. Edits made since it was asked for stay; where both changed
 * the same value, or the result would have a new problem, it is refused with the reason.
 */
export function rebase(
  p: Proposal,
  current: PortfolioConfig
): { ok: true; config: PortfolioConfig } | { ok: false; message: string } {
  let next: PortfolioConfig;
  try {
    if (p.scope) {
      const scope: Scope = scopes[p.scope.id];
      const t = p.scope.target;
      if (!scope.schema(current, t)) return fail('This part is no longer on the page.');
      next = scope.write(current, t, merge3(scope.read(p.base, t), scope.read(current, t), scope.read(p.proposed, t)));
    } else next = merge3(p.base, current, p.proposed) as PortfolioConfig;
  } catch (error) {
    if (error instanceof Conflict) return fail(CHANGED);
    throw error;
  }
  const issue = newIssues(current, next)[0];
  return issue ? refused(issue) : { ok: true, config: next };
}

/** Accept: one `store.change` call, so one Undo step, on the config as it is when the button is pressed. */
export function accept(p: Proposal, change: (key: string, update: (c: PortfolioConfig) => PortfolioConfig) => void) {
  change(`ai:${Date.now()}`, (current) => {
    const r = rebase(p, current);
    return r.ok ? r.config : current;
  });
}
