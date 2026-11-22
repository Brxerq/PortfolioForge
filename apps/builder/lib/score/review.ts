import { z } from 'zod';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { dropNulls } from '../ai/schema';
import { fence, RULES, type Ask } from '../ai/types';
import { toJson } from '../json-schema';
import { stepFor } from './go';
import type { AiReview } from './index';
import { CATEGORIES, FIX_SKILLS } from './types';

const [MARK_MAX, WEIGHT_MIN, WEIGHT_MAX, SUGGESTIONS_MAX] = [100, 1, 5, 10];
const Mark = z.number().int().min(0).max(MARK_MAX);
export const ReviewReply = z.strictObject({
  categories: z.strictObject({ content: Mark, seo: Mark, accessibility: Mark, design: Mark }),
  suggestions: z
    .array(
      z.strictObject({
        category: z.enum(CATEGORIES),
        message: z.string().trim().min(1).max(200),
        weight: z.number().int().min(WEIGHT_MIN).max(WEIGHT_MAX),
        path: z.string().max(200).optional(),
        skill: z.enum(FIX_SKILLS).optional()
      })
    )
    .max(SUGGESTIONS_MAX)
});

type Raw = Record<string, unknown>;
const isRaw = (v: unknown): v is Raw => !!v && typeof v === 'object' && !Array.isArray(v);
const clamp = (v: unknown, min: number, max: number) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : v;

/**
 * The reply brought inside the limits a provider's schema mode drops (whole numbers, ranges, the list length):
 * a score of 85.5 or 11 suggestions is a usable review, not a failed one. Anything else is left for the check.
 */
function fitReply(value: unknown): unknown {
  if (!isRaw(value)) return value;
  const { categories, suggestions } = value;
  return {
    ...value,
    ...(isRaw(categories) && {
      categories: Object.fromEntries(Object.entries(categories).map(([k, v]) => [k, clamp(v, 0, MARK_MAX)]))
    }),
    ...(Array.isArray(suggestions) && {
      suggestions: suggestions
        .slice(0, SUGGESTIONS_MAX)
        .map((s) => (isRaw(s) ? { ...s, weight: clamp(s.weight, WEIGHT_MIN, WEIGHT_MAX) } : s))
    })
  };
}

/** JSON with every object's keys sorted, so the same config always gives the same text. */
const stable = (v: unknown): string =>
  Array.isArray(v)
    ? `[${v.map(stable).join(',')}]`
    : v && typeof v === 'object'
      ? `{${Object.keys(v)
          .sort()
          .filter((k) => (v as Record<string, unknown>)[k] !== undefined)
          .map((k) => `${JSON.stringify(k)}:${stable((v as Record<string, unknown>)[k])}`)
          .join(',')}}`
      : JSON.stringify(v);

/** A short fingerprint of the config (FNV-1a over its stable JSON): a review is kept while it is the same. */
export function configHash(config: PortfolioConfig): string {
  let h = 0x811c9dc5;
  const text = stable(config);
  // Every UTF-16 unit, so two emoji that share a high surrogate still differ.
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193) >>> 0;
  return h.toString(16);
}

/** What is sent: the config without the pictures' files and previews (only their alt text and size). */
const sendable = (config: PortfolioConfig) => ({
  ...config,
  assets: Object.fromEntries(
    Object.entries(config.assets).map(([id, a]) => [id, { alt: a.alt, decorative: a.decorative, width: a.width }])
  )
});

/**
 * "Review with AI": the AI scores each category from 0 to 100 and adds up to 10 suggestions. The reply is checked
 * with `ReviewReply`; a path that no step shows is dropped, so a suggestion never jumps to nowhere.
 */
export async function review(
  config: PortfolioConfig,
  ask: Ask,
  signal?: AbortSignal
): Promise<{ ok: true; review: AiReview } | { ok: false; message: string; cancelled?: boolean }> {
  const json = toJson(ReviewReply);
  const r = await ask(
    {
      system: `You review a person's portfolio page, given as its config in JSON.
Score each category from 0 to 100: content (is it clear what they do and what they made), seo (title, description, address), accessibility (alt text, readable text, motion), design (does the look suit the content).
Add up to 10 short suggestions, each with its category, a weight from 1 (small) to 5 (large) and, when it is about one field, its config path (like profile.bio or sections[2].content.items[0].description).
Name a skill only when it does the suggestion: ${FIX_SKILLS.join(', ')}.
${RULES}`,
      user: `The config:\n${fence('content', JSON.stringify(sendable(config)))}`,
      schema: json
    },
    signal
  );
  if (!r.ok) return { ok: false, message: r.message, cancelled: r.cancelled };
  const parsed = ReviewReply.safeParse(fitReply(dropNulls(r.value)));
  if (!parsed.success) {
    const first = parsed.error.issues[0]!;
    return { ok: false, message: `The AI reply does not fit: ${first.path.join('.') || 'reply'}: ${first.message}` };
  }
  return {
    ok: true,
    review: {
      categories: parsed.data.categories,
      suggestions: parsed.data.suggestions.map(({ path, ...s }, i) => ({
        ...s,
        id: `ai:${i}`,
        ...(path && stepFor(config, path) ? { path } : {})
      })),
      configHash: configHash(config)
    }
  };
}

// The last review, kept in memory outside the screen so it outlives a step change, not a reload (no browser
// storage). It stays after a change too, so acting on one suggestion does not take the others away; `fresh` says
// whether the page is still the one it reviewed, and Review with AI works again once it is not.
let kept: AiReview | null = null;
export const keepReview = (r: AiReview | null) => void (kept = r);
/** A suggestion the person fixed leaves the kept review; the others stay. */
export const dropKeptSuggestion = (id: string) =>
  void (kept &&= { ...kept, suggestions: kept.suggestions.filter((s) => s.id !== id) });
export const keptReview = (config: PortfolioConfig): (AiReview & { fresh: boolean }) | undefined =>
  kept ? { ...kept, fresh: kept.configHash === configHash(config) } : undefined;
