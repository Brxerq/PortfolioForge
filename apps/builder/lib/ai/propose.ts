import { z } from 'zod';
import type { Issue, PortfolioConfig } from '@portfolioforge/schema';
import { registry } from '@portfolioforge/sections';
import { check } from '../check';
import { addSection, moveSection, removeSection, updateSection } from '../history';
import { toJson } from '../json-schema';
import { changeKey, changes, keep } from './diff';
import { dropNulls } from './schema';
import { scopes, type Scope, type ScopeId, type Target } from './scopes';
import { fieldList, pictureChoices } from './fields';
import { listKey, withLayout, type NewSection } from './scopes/section';
import type { Skill } from './skills/types';
import { fence, INSTRUCTION_MAX, NEW_SECTION, RULES, type Ask } from './types';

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
  /**
   * A section of another kind, from one section's Edit with AI: `id` is the new section, `from` the section it
   * replaces or goes below. It has no `scope`, so Accept merges the whole config and the old section's place is kept.
   */
  newSection?: NewSection & { id: string; from: string };
  /** The reply's one line on what it could not do and what it offers instead. The model's words: shown, never run. */
  note?: string;
};
export type Proposed = { ok: true; proposal: Proposal } | { ok: false; message: string; cancelled?: boolean };

const fail = (message: string) => ({ ok: false as const, message });
export const CHANGED = 'Your portfolio changed here after you asked. Send again.';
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

/**
 * `proposed` with each contact section's `form` as it is in `base` (by section id), none for a section `base` has
 * not: the form's address gets visitors' names, emails and messages, so no AI reply may set, change or remove it.
 */
export function keepFormAction(base: PortfolioConfig, proposed: PortfolioConfig): PortfolioConfig {
  let out = proposed;
  for (const s of proposed.sections) {
    if (s.kind !== 'contact') continue;
    const was = base.sections.find((b) => b.id === s.id && b.kind === 'contact')?.content as { form?: unknown };
    const { form, ...rest } = s.content as { form?: unknown };
    if (same(form, was?.form)) continue;
    out = updateSection(out, s.id, { content: was?.form === undefined ? rest : { ...rest, form: was.form } });
  }
  return out;
}

/** A proposal from a config a change produced, refused when the change brings a new problem. */
export function proposalFrom(base: PortfolioConfig, changed: PortfolioConfig, scope?: Proposal['scope']): Proposed {
  const proposed = keepFormAction(base, changed);
  const issue = newIssues(base, proposed)[0];
  return issue ? refused(issue) : { ok: true, proposal: { base, proposed, scope } };
}

/** At most this many problems go back to the model, and into the message the person sees. */
const ISSUES_MAX = 8;
const list = (issues: string[]) => issues.slice(0, ISSUES_MAX).join('; ');

/**
 * Asks for a value that fits `schema` and turns it into a proposal with `apply`. The reply is checked with
 * the zod schema, then the whole config with `check`. A reply that fails either goes back once with its problems,
 * for a fixed one; a second failure is refused with every problem. `user` is what is sent (the data and the
 * instruction); the JSON Schema goes along as `schema` (providers without a schema mode put it in the prompt).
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
  /** Called when the reply goes back once to be fixed, so the screen can say why it still waits. */
  onRetry?: () => void;
}): Promise<Proposed> {
  const { config, schema } = input;
  const json = toJson(schema);
  // The fields with their limits lead every request: structured output modes drop lengths and patterns.
  const first = `Fields of the reply:
${fieldList(json)}

${input.user}`;
  let user = first;
  for (let attempt = 0; ; attempt++) {
    const r = await input.ask({ system: input.system, user, schema: json }, input.signal);
    if (!r.ok) return { ok: false, message: r.message, cancelled: r.cancelled };
    const parsed = schema.safeParse(dropNulls(r.value));
    let issues: string[];
    let fit = false;
    if (parsed.success) {
      const proposed = keepFormAction(config, input.apply(config, parsed.data));
      const found = newIssues(config, proposed);
      if (!found.length) return { ok: true, proposal: { base: config, proposed, scope: input.scope } };
      issues = found.map((i) => `${i.path}: ${i.message}`);
      fit = true;
    } else issues = parsed.error.issues.map((i) => `${i.path.join('.') || 'reply'}: ${i.message}`);
    // Plain words first; the paths say where. The second failure is what the person sees.
    if (attempt === 1 || input.signal?.aborted)
      return fail(
        `${fit ? 'This reply cannot be used.' : 'The AI reply does not fit:'} ${list(issues)}. It was sent back once to be fixed.`
      );
    input.onRetry?.();
    // The problems quote the reply's own values, so they are fenced like the reply.
    const problems = issues
      .slice(0, ISSUES_MAX)
      .map((i) => `- ${i}`)
      .join('\n');
    user = `${first}

Your last reply:
${fence('content', JSON.stringify(r.value ?? null))}

It cannot be used, for these reasons:
${fence('content', problems)}
Send the whole value again with these problems fixed. Change nothing else.`;
  }
}

/** What a scope's request is told besides the value: the person and the page, read-only. Never the email. */
function context(config: PortfolioConfig, scope: ScopeId) {
  const { name, headline, bio } = config.profile;
  return {
    ...(scope !== 'profile' && { name, headline, bio }),
    theme: config.look.theme,
    sections: config.sections.map((s) => ({ id: s.id, kind: s.kind, ...(s.title && { title: s.title }) }))
  };
}

/**
 * The target with `itemId` when the picked list item has an id, so Accept finds it after a reorder; for skills
 * with the picked item's `group`, so the reply and Accept read that group whatever the reply does to it.
 */
function pin(config: PortfolioConfig, target: Target): Target {
  if (target.item === undefined || target.itemId || target.group !== undefined) return target;
  const s = config.sections.find((x) => x.id === target.sectionId);
  const def = s && registry[s.kind as keyof typeof registry];
  const key = def?.schema && listKey(def.schema);
  const item = key && ((s!.content as Record<string, unknown[]>)[key] ?? [])[target.item];
  if (s?.kind === 'skills' && isObject(item) && typeof item.group === 'string') return { ...target, group: item.group };
  const id = isObject(item) && typeof item.id === 'string' ? item.id : undefined;
  return id ? { ...target, itemId: id } : target;
}

/**
 * "Edit with AI" on one scope: sends that scope's value, its fields with their limits and choices, what the part
 * is for, read-only context and the instruction, and proposes the new value. With `followUp`, the last proposal
 * and the person's feedback on it go along too.
 */
export async function propose(input: {
  config: PortfolioConfig;
  scope: ScopeId;
  target?: Target;
  instruction: string;
  followUp?: { previous: unknown; feedback: string };
  ask: Ask;
  signal?: AbortSignal;
  onRetry?: () => void;
}): Promise<Proposed> {
  const { config } = input;
  const target = pin(config, input.target ?? {});
  const scope: Scope = scopes[input.scope];
  const own = scope.schema(config, target);
  if (!own) return fail('This part is no longer on the page.');
  const handing = handsOff(input.scope, target) && own instanceof z.ZodObject;
  const noting = own instanceof z.ZodObject;
  const noted = noting ? own.extend({ note: Note }) : own;
  const schema = handing ? (noted as z.ZodObject).extend({ design: DesignWish }) : noted;
  const instruction = input.instruction.trim();
  if (!instruction) return fail('Say what to change first');
  const feedback = input.followUp?.feedback.trim() ?? '';
  for (const text of [instruction, feedback])
    if (text.length > INSTRUCTION_MAX) return fail(`The instruction is longer than ${INSTRUCTION_MAX} characters`);
  if (input.followUp && !feedback) return fail('Say what to change first');
  const json = toJson(schema);
  const part = target.part ? `\n\nThe person clicked this part of it: ${target.part}.` : '';
  const choices = pictureChoices(json, config);
  const follow = followText(input.followUp);
  // An ask for a section of another kind is not written: that section is filled in a second request.
  let asked: NewSection | undefined;
  // A colour, font or theme wish is not written here either: the look gets it in a second request.
  let design = false;
  let note: string | undefined;
  const r = await proposeValue({
    config,
    schema,
    system: `You edit ${scope.label} of a person's portfolio page.
${scope.guide?.(config, target) ?? ''}${handing ? `\n${input.scope === 'section' ? DESIGN_RULE_SECTION : DESIGN_RULE}` : ''}${noting ? `\n${NOTE_RULE}` : ''}
You get its fields with their limits and allowed values, read-only context about the person and the page, its current value as JSON and the person's instruction. Return the whole new value.
Change only what the instruction asks for. Keep everything else exactly as it is, including ids and pictures ("asset"). Do not change the context: it is there to read.
${RULES}`,
    user: `${
      choices &&
      `${choices}

`
    }Context (read-only):
${fence('content', JSON.stringify(context(config, input.scope)))}

Current value:
${fence('content', JSON.stringify(scope.read(config, target)))}

Instruction:
${instruction}${part}${follow}`,
    apply: (c, reply) => {
      // The note is the reply's word to the person, not a value: it is never written.
      let value: unknown = reply;
      if (noting && isObject(reply)) {
        const { note: said, ...rest } = reply;
        note = typeof said === 'string' && said.trim() ? said.trim() : undefined;
        value = rest;
      }
      const want = isObject(value) ? (value.newSection as NewSection | undefined) : undefined;
      const kind = c.sections.find((s) => s.id === target.sectionId)?.kind;
      // The same kind in its own place is an edit: only another kind, or a new section below, goes on.
      asked = want && !(want.where === 'replace' && want.kind === kind) ? want : undefined;
      if (!handing) return asked ? c : scope.write(c, target, value);
      // The profile and site scopes write their value whole, so `design` never reaches `write`.
      const { design: wish, ...rest } = value as Record<string, unknown>;
      design = wish === true && !asked;
      return asked || design ? c : scope.write(c, target, rest);
    },
    ask: input.ask,
    signal: input.signal,
    onRetry: input.onRetry,
    scope: { id: input.scope, target }
  });
  if (r.ok && asked)
    return proposeSection({ ...input, ...asked, instruction, from: target.sectionId ?? '', followUp: undefined });
  // The person's own words go on (the reply's are not trusted), with what they were looking at as the hint. A
  // follow-up's feedback may hold the wish, so it goes too; alone when both would pass the limit.
  const wish = feedback ? `${instruction}\n\n${feedback}` : instruction;
  if (r.ok && design)
    return propose({
      ...input,
      scope: 'look',
      target: { full: true, part: designHint(config, input.scope, target) },
      instruction: wish.length > INSTRUCTION_MAX ? feedback : wish,
      followUp: undefined
    });
  if (!r.ok) return r;
  const told: Proposed = note ? { ok: true, proposal: { ...r.proposal, note } } : r;
  return input.scope === 'page' && told.ok ? fillNew(told.proposal, wish, input) : told;
}

const followText = (followUp?: { previous: unknown; feedback: string }) =>
  followUp
    ? `

Your last proposal:
${fence('content', JSON.stringify(followUp.previous ?? null))}

The person's feedback on it:
${followUp.feedback.trim()}
Return the whole value again: your last proposal with the feedback applied.`
    : '';

/**
 * Whether a reply on this part may hand a colour, font or theme wish to the look: a whole section, the profile and
 * the site, whose own values cannot hold one. Never the look or the list of sections, so a hand-off cannot repeat.
 */
export const handsOff = (scope: ScopeId, target: Target) =>
  scope === 'profile' || scope === 'site' || (scope === 'section' && !!target.full && target.item === undefined);

const DesignWish = z
  .boolean()
  .optional()
  .describe(
    'true only when the instruction asks for fonts, the theme or a page background. Then return the other fields as they are now: the design is changed in the next step.'
  );
/** The profile and the site: no colour of their own, and only the Design step changes the page's colours. */
const DESIGN_RULE =
  'Fonts, the theme and the page background are not in this value: they are the page design. When the instruction asks for one of them (for example "a serif font"), set design to true instead of changing this value. A colour is not changed from here: say in note that a section takes its own colour in its own Edit with AI (the hero for the name banner), and that the page\'s colours are in the Design step.';
/** A section: a colour is its own (sectionAccent), so only fonts, the theme and the page background go on. */
const DESIGN_RULE_SECTION =
  'Fonts, the theme and the page background are not in this value: they are the page design, the same on every section. When the instruction asks for one of them (for example "a serif font"), set design to true instead of changing this value. A colour is not the page design: it is this section\'s own (sectionAccent), so never set design for a colour.';

const Note = z
  .string()
  .max(200)
  .optional()
  .describe(
    'Leave out when you did what was asked. Else one short line for the person, in their language: what you cannot do here, and what you can do instead'
  );
const NOTE_RULE =
  "When you cannot do what the instruction asks (a font size for one word, an animation the theme lacks, a field that takes no marks), never return the value unchanged in silence: set note to one line that says what you can do instead and offers it, for example \"I cannot change one word's size. I can make it bold or give it the accent colour.\" Do the nearest thing only when it is clearly what the person wants; else change nothing and offer it. The contact form's send address (form.action) is never changed here, as it gets visitors' messages: when asked, say in note that it is typed by hand in the contact section's form field.";

/** What the person was looking at, for the look request a hand-off makes: the section's kind, not its title. */
function designHint(config: PortfolioConfig, scope: ScopeId, target: Target): string {
  if (scope === 'profile') return 'the profile (the name and headline in the hero, at the top of the page)';
  if (scope === 'site') return 'the site settings';
  const kind = config.sections.find((s) => s.id === target.sectionId)?.kind ?? 'section';
  return kind === 'hero' ? 'the hero section (the name banner at the top of the page)' : `the ${kind} section`;
}

type Asking = { ask: Ask; signal?: AbortSignal; onRetry?: () => void };

/** A section as a new section's request has it: its content with its layout and title beside it. */
export function sectionValue(config: PortfolioConfig, id: string): Record<string, unknown> | undefined {
  const s = config.sections.find((x) => x.id === id);
  return s && { ...(s.content as object), sectionLayout: s.variant, sectionTitle: s.title ?? '' };
}

/**
 * Fills the section `id` of `config` (just put in, with its kind's sample content) from the instruction, checked
 * with its kind's schema. `from` is the section it replaces or goes below, sent to read. The proposal is against
 * `base`, the config without the new section.
 */
async function fill(
  input: Asking & {
    base: PortfolioConfig;
    config: PortfolioConfig;
    id: string;
    from?: PortfolioConfig['sections'][number];
    where?: NewSection['where'];
    instruction: string;
    followUp?: { previous: unknown; feedback: string };
  }
): Promise<Proposed> {
  const { config, id, from, where } = input;
  const s = config.sections.find((x) => x.id === id)!;
  const def = registry[s.kind as keyof typeof registry]!;
  const schema = withLayout(def, config.look.theme);
  const choices = pictureChoices(toJson(schema), config);
  // Titles are the person's text, so the old section goes in fenced, like the value.
  const near = from && { kind: from.kind, ...(from.title && { title: from.title }), content: from.content };
  const place = !near
    ? ''
    : where === 'replace'
      ? ' It takes the place of the section you get to read.'
      : ' It goes below the section you get to read.';
  const r = await proposeValue({
    config,
    schema,
    system: `${NEW_SECTION} of a person's portfolio page: a ${def.kind} section (${def.label}).${place}
${def.aiGuide ? `What ${def.label} is for: ${def.aiGuide}` : ''}
You get its fields with their limits and allowed values, read-only context about the person and the page, its sample content as JSON and the person's instruction. Return the whole value of the new section.
Fill it from the instruction${near ? ' and from the section you get to read, where they fit' : ''}. For anything they do not give, keep the sample text as it is: the person fills it in later. Never make up names, companies, numbers, dates or links. sectionTitle is a short title the instruction asks for (for example "Sponsors"), or empty for the default title.
${RULES}`,
    user: `${choices ? `${choices}\n\n` : ''}Context (read-only):
${fence('content', JSON.stringify(context(config, 'section')))}
${
  near
    ? `
The section it ${where === 'replace' ? 'replaces' : 'goes below'} (read-only):
${fence('content', JSON.stringify(near))}
`
    : ''
}
Sample content:
${fence('content', JSON.stringify(sectionValue(config, id)))}

Instruction:
${input.instruction}${followText(input.followUp)}`,
    apply: (c, value) => {
      const { sectionLayout, sectionTitle, ...content } = value as Record<string, unknown> & {
        sectionLayout?: string;
        sectionTitle?: string;
      };
      // Left out keeps the title the page reply gave; empty goes back to the default.
      const title = sectionTitle === undefined ? s.title : sectionTitle || undefined;
      return updateSection(c, id, { content, variant: sectionLayout ?? s.variant, title });
    },
    ask: input.ask,
    signal: input.signal,
    onRetry: input.onRetry
  });
  return r.ok ? { ok: true, proposal: { base: input.base, proposed: r.proposal.proposed } } : r;
}

/**
 * A section of another kind in the place of the section `from` (`where: 'replace'`, under a new id), or a new
 * section below it (`'after'`), filled from the instruction with that kind's schema. With `followUp`, its last
 * proposal and the person's feedback go along.
 */
export async function proposeSection(
  input: Asking &
    NewSection & {
      config: PortfolioConfig;
      from: string;
      instruction: string;
      followUp?: { previous: unknown; feedback: string };
    }
): Promise<Proposed> {
  const { config, kind, where } = input;
  const at = config.sections.findIndex((s) => s.id === input.from);
  const def = registry[kind as keyof typeof registry];
  if (at < 0 || !def) return fail('This part is no longer on the page.');
  const old = config.sections[at]!;
  const added = addSection(config, { kind: def.kind, variant: Object.keys(def.variants)[0]!, content: def.defaults });
  let placed = moveSection(added.config, added.id, at + 1 - config.sections.length);
  if (where === 'replace') placed = updateSection(removeSection(placed, old.id), added.id, { enabled: old.enabled });
  const r = await fill({ ...input, base: config, config: placed, id: added.id, from: old });
  return r.ok ? { ok: true, proposal: { ...r.proposal, newSection: { kind, where, id: added.id, from: old.id } } } : r;
}

/**
 * The page's new sections, each filled from the instruction in its own request, so they start with the person's
 * words where they gave some. Without a new section the proposal is as it was. With one it has no `scope`: the
 * page scope writes sample content for a new section, so Accept merges the whole config instead.
 */
// shortcut: one request per new section, one after the other; send them together if many new sections are common.
async function fillNew(p: Proposal, instruction: string, asking: Asking): Promise<Proposed> {
  const old = new Set(p.base.sections.map((s) => s.id));
  const fresh = p.proposed.sections.filter((s) => !old.has(s.id)).map((s) => s.id);
  if (!fresh.length) return { ok: true, proposal: p };
  let proposed = p.proposed;
  for (const id of fresh) {
    const r = await fill({ ...asking, base: p.base, config: proposed, id, instruction });
    if (!r.ok) return r;
    proposed = r.proposal.proposed;
  }
  return { ok: true, proposal: { base: p.base, proposed, note: p.note } };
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
      if (!stillThere(p, current)) return fail(CHANGED);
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
 * False when the proposal is for a list item found only by its place (no id) and that place now holds something
 * else than when it was asked for: an item put in above it, or the item changed. Writing by place would then
 * change the wrong item.
 */
export function stillThere(p: Proposal, current: PortfolioConfig): boolean {
  const t = p.scope?.target;
  if (!p.scope || !t || t.item === undefined || t.itemId || t.group !== undefined) return true;
  const scope: Scope = scopes[p.scope.id];
  return same(scope.read(p.base, t), scope.read(current, t));
}

/**
 * The proposal with the unticked changes (by `changeKey`) taken back, against the config as it is now: what
 * Accept writes and what a follow-up sends as the last proposal. Unchanged when nothing is unticked.
 */
export function withTicks(
  p: Proposal,
  current: PortfolioConfig,
  skipped: ReadonlySet<string>
): { ok: true; proposal: Proposal } | { ok: false; message: string } {
  if (!skipped.size) return { ok: true, proposal: p };
  const merged = rebase(p, current);
  if (!merged.ok) return merged;
  const skip = changes(current, merged.config).filter((c) => skipped.has(changeKey(c)));
  return { ok: true, proposal: { ...p, base: current, proposed: keep(current, merged.config, skip) } };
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
