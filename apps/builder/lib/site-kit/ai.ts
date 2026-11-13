import { z } from 'zod';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { fence, RULES, type Ask } from '../ai/types';
import { sanitizeSvg, type Cleaned } from './svg';
import { FAVICON_SIZE, SHARE, type Colors } from './templates';

// "Make with AI": the provider sends an SVG design as JSON. It is not a config change, so it does not go
// through `propose`; the reply is checked here and the SVG rebuilt from an allow-list (svg.ts).

export const SVG_MAX = 60_000;
const Reply = z.strictObject({ svg: z.string().min(1).max(SVG_MAX) });
const SCHEMA = {
  type: 'object',
  properties: { svg: { type: 'string', maxLength: SVG_MAX } },
  required: ['svg'],
  additionalProperties: false
};

export type Kind = 'favicon' | 'share';
export const SIZE: Record<Kind, { width: number; height: number }> = {
  favicon: { width: FAVICON_SIZE, height: FAVICON_SIZE },
  share: SHARE
};

const SYSTEM = `You design small pictures for a personal website as SVG. ${RULES}
- Reply with JSON {"svg": "<svg ...>...</svg>"} only.
- Use only shapes, paths, text and gradients. No <script>, <style>, <image>, <foreignObject>, links or outside files.`;

/** What is sent: the name, the headline (share image only) and the colours. Nothing else from the config. */
export function svgRequest(kind: Kind, config: PortfolioConfig, colors: Colors) {
  const { width, height } = SIZE[kind];
  const what =
    kind === 'favicon'
      ? `A site icon (favicon) of ${width} by ${height} with the person's initials. It must read at 16 pixels.`
      : `A social share image of ${width} by ${height} with the person's name and headline, readable as a small card.`;
  const data = JSON.stringify({
    name: config.profile.name,
    ...(kind === 'share' && { headline: config.profile.headline }),
    colors
  });
  return {
    system: SYSTEM,
    user: `${what} Use these colours; keep text readable (WCAG AA contrast). The width and height are ${width} and ${height}.\n${fence('content', data)}`,
    schema: SCHEMA
  };
}

/** Asks for one design and returns it cleaned, or why there is none. */
export async function askSvg(
  kind: Kind,
  config: PortfolioConfig,
  colors: Colors,
  ask: Ask,
  signal?: AbortSignal
): Promise<({ ok: true } & Cleaned) | { ok: false; message: string; cancelled?: boolean }> {
  const r = await ask(svgRequest(kind, config, colors), signal);
  if (!r.ok) return r;
  const reply = Reply.safeParse(r.value);
  if (!reply.success)
    return { ok: false, message: `The reply was not a design: svg must be SVG text of at most ${SVG_MAX} characters.` };
  const { width, height } = SIZE[kind];
  const cleaned = sanitizeSvg(reply.data.svg, width, height);
  if (!cleaned.svg) return { ok: false, message: 'The reply was not a design: it has no <svg> element.' };
  return { ok: true, ...cleaned };
}
