import type { ComponentType } from 'react';
import type { z } from 'zod';
import type { Look, PortfolioConfig, Profile, SectionKind, SectionStyle } from '@portfolioforge/schema';
import type { Strings } from './strings';

/** What a variant can read besides its own content. */
export type SectionContext = {
  profile: Profile;
  assets: PortfolioConfig['assets'];
  basePath: string;
  strings: Strings;
  /** The id the variant puts on its heading; the section is labelled by it. */
  headingId: string;
  /** The user's heading for this section, if they renamed it. */
  title: string | undefined;
};

/** Every variant gets the same props. `tokens` is the look; colours come only from CSS tokens. */
export type VariantProps<C> = { content: C; style: SectionStyle | undefined; tokens: Look; ctx: SectionContext };

/**
 * The builder's form for one section's content. `value` is the draft and may not be valid yet.
 * `errors` maps a content path such as `ctas[1].href` to its message.
 */
export type EditorProps<C> = { value: C; onChange: (v: C) => void; errors: Record<string, string> };

export type SectionDef<S extends z.ZodType = z.ZodType> = {
  kind: SectionKind;
  label: string;
  /** For the builder's AI helper: what the section is for and what a good result looks like. */
  aiGuide?: string;
  schema: S;
  defaults: z.infer<S>;
  /** The first variant is the default. */
  variants: Record<string, { label: string; Component: ComponentType<VariantProps<z.infer<S>>> }>;
  /** Builder-only form, loaded lazily so it never reaches the generated site. */
  editor?: () => Promise<{ default: ComponentType<EditorProps<z.infer<S>>> }>;
};

export const defineSection = <S extends z.ZodType>(def: SectionDef<S>) => def;

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- each entry has its own content type
export type SectionRegistry = Partial<Record<SectionKind, SectionDef<any>>>;
