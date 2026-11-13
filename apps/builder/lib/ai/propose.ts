import type { z } from 'zod';
import type { Issue, PortfolioConfig } from '@portfolioforge/schema';
import { check } from '../check';
import { toJson } from '../json-schema';
import { dropNulls } from './schema';
import { scopes, type Scope, type ScopeId, type Target } from './scopes';
import type { Skill } from './skills/types';
import { fence, INSTRUCTION_MAX, RULES, type Ask } from './types';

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
  const old = new Set(check(before).issues.map((i) => issueKey(before, i)));
  return check(after).issues.filter((i) => !old.has(issueKey(after, i)));
}

/**
 * An issue's path with list places swapped for item ids where the item has one (`sections.#hero.title`), so a
 * reorder does not make an old problem look new. `config` is the config the issue was found in.
 */
function issueKey(config: unknown, issue: Issue): string {
  let at: unknown = config;
  const parts = issue.path.split('.').map((part) => {
    const item: unknown = Array.isArray(at) && /^\d+$/.test(part) ? at[Number(part)] : undefined;
    at = isObject(at) || Array.isArray(at) ? (at as Record<string, unknown>)[part] : undefined;
    return isObject(item) && typeof item.id === 'string' ? `#${item.id}` : part;
  });
  return `${parts.join('.')}\n${issue.message}`;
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
    user: `Content:\n${fence('content', JSON.stringify(scope.read(config, target)))}\n\nInstruction:\n${instruction}${part}`,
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

type WithId = Record<string, unknown> & { id: string };
/** The list's items when every one is an object with its own unique string `id`, else null. */
const byId = (list: unknown[]): Map<string, WithId> | null => {
  const map = new Map<string, WithId>();
  for (const item of list) {
    if (!isObject(item) || typeof item.id !== 'string' || map.has(item.id)) return null;
    map.set(item.id, item as WithId);
  }
  return map;
};

/**
 * Lists whose items carry ids (sections, jobs, projects) merge item by item, so a reorder on one side and an
 * edit on the other both stay. Both sides reordering differently, or one side removing an item the other
 * changed, is a conflict.
 */
function mergeById(base: unknown[], current: unknown[], next: unknown[]): unknown[] {
  const [b, c, n] = [byId(base), byId(current), byId(next)];
  if (!b || !c || !n) throw new Conflict();
  // The order of the items all three share; the side that changed it gives the order.
  const shared = (m: Map<string, WithId>) => [...m.keys()].filter((id) => b.has(id) && c.has(id) && n.has(id));
  const [ob, oc, on] = [shared(b), shared(c), shared(n)];
  const nextOrdered = !same(ob, on);
  if (nextOrdered && !same(ob, oc) && !same(oc, on)) throw new Conflict();
  const [lead, other] = nextOrdered ? [n, c] : [c, n];
  const merged = (id: string) => merge3(b.get(id), c.get(id), n.get(id));
  const out: [string, unknown][] = [];
  for (const id of lead.keys()) {
    const v = merged(id);
    if (v !== undefined) out.push([id, v]);
  }
  // Items only the other side added go in after the item they follow there.
  let after = -1;
  for (const id of other.keys()) {
    const at = out.findIndex(([k]) => k === id);
    if (at >= 0) {
      after = at;
      continue;
    }
    const v = merged(id);
    if (v === undefined) continue;
    out.splice(after + 1, 0, [id, v]);
    after++;
  }
  return out.map(([, v]) => v);
}

/**
 * Three-way merge of JSON values: `next` is a change made to `base`; `current` is what `base` has become
 * since. A value only one side changed takes that side's. A value both changed differently is a conflict:
 * neither is dropped silently. A value one side removed and the other changed is a conflict too.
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
  // Lists without ids cannot be matched item by item: both sides changed it, so neither change is guessed.
  if (Array.isArray(base) && Array.isArray(current) && Array.isArray(next)) return mergeById(base, current, next);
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

/**
 * Accept: one `store.change` call, so one Undo step, on the config as it is when the button is pressed.
 * Returns the rebase result: when it failed nothing was written, and `message` says why.
 */
export function accept(
  p: Proposal,
  change: (key: string, update: (c: PortfolioConfig) => PortfolioConfig) => void
): { ok: true } | { ok: false; message: string } {
  let result: { ok: true } | { ok: false; message: string } = { ok: true };
  change(`ai:${Date.now()}`, (current) => {
    const r = rebase(p, current);
    if (r.ok) return r.config;
    result = r;
    return current;
  });
  return result;
}
