import type { ComponentType } from 'react';
import type { z } from 'zod';
import type { Look, PortfolioConfig, Profile, SectionKind, SectionStyle, ThemeId } from '@portfolioforge/schema';
import type { Strings } from './strings';

/** What a variant can read besides its own content. */
export type SectionContext = {
  profile: Profile;
  assets: PortfolioConfig['assets'];
  basePath: string;
  /**
   * The address of this language's page, with the base path: `/` for the main language, `/<tag>/` for a translation.
   * A link to another page of the site (a blog post) starts with it.
   */
  home: string;
  strings: Strings;
  /** The page theme's own fixed words (`packages/themes/src/<theme>/strings.ts`) in the site's language. */
  words: Record<string, string>;
  /** The CV file under the site (`uploads/<name>.pdf`), when the owner set one. */
  cv?: string;
  /** The BCP 47 tag the page draws in (a translation page's own), for `Intl` dates and numbers. */
  language: string;
  /** `rtl` for a right-to-left `language`, else `ltr`. */
  dir: 'ltr' | 'rtl';
  /** The id the variant puts on its heading; the section is labelled by it. */
  headingId: string;
  /** The user's heading for this section, if they renamed it. */
  title: string | undefined;
  /**
   * Every enabled section on the page, in page order, with its checked content, for a layout that draws from
   * another section (skills strength counts the experience and project `skills`). Read only; narrow `content` by
   * `kind` yourself and do not import another kind's code.
   */
  sections: readonly { id: string; kind: SectionKind; content: unknown }[];
};

/** Every variant gets the same props. `tokens` is the look; colours come only from CSS tokens. */
export type VariantProps<C> = { content: C; style: SectionStyle | undefined; tokens: Look; ctx: SectionContext };

/**
 * The builder's form for one section's content. `value` is the draft and may not be valid yet.
 * `errors` maps a content path such as `ctas[1].href` to its message.
 */
export type EditorProps<C> = { value: C; onChange: (v: C) => void; errors: Record<string, string> };

/** One way to draw a kind: its name in the builder's Layout list and its component. */
export type Layout<C = unknown> = { label: string; Component: ComponentType<VariantProps<C>> };

export type SectionDef<S extends z.ZodType = z.ZodType> = {
  kind: SectionKind;
  label: string;
  /** For the builder's AI helper: what the section is for and what a good result looks like. */
  aiGuide?: string;
  schema: S;
  defaults: z.infer<S>;
  /** The first variant is the default. */
  variants: Record<string, Layout<z.infer<S>>>;
  /**
   * A theme's own layouts for this kind, by variant id (each id one of `variants`). Filled from
   * packages/sections/src/themed/<theme>/ by the registry; read them with `resolveLayout` and `layoutsFor`.
   */
  themed?: Partial<Record<ThemeId, Record<string, Layout<z.infer<S>>>>>;
  /** Builder-only form, loaded lazily so it never reaches the generated site. */
  editor?: () => Promise<{ default: ComponentType<EditorProps<z.infer<S>>> }>;
};

export const defineSection = <S extends z.ZodType>(def: SectionDef<S>) => def;

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- each entry has its own content type
export type SectionRegistry = Partial<Record<SectionKind, SectionDef<any>>>;

/** A theme's own layouts: kind, then variant id (one of the kind's own `variants`), then the layout. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- each kind has its own content type
export type ThemedLayouts = Partial<Record<SectionKind, Record<string, Layout<any>>>>;

/** The layouts a theme offers for a kind: the theme's own map when it has one, else the kind's own variants. */
export function layoutsFor<S extends z.ZodType>(
  def: SectionDef<S>,
  theme: ThemeId
): Record<string, Layout<z.infer<S>>> {
  const own = def.themed?.[theme];
  return own && Object.keys(own).length ? own : def.variants;
}

/**
 * The one layout a section draws in a theme. The theme's layout for the variant; else the theme's first layout
 * for the kind (a variant it does not offer); else the kind's own variant (a theme with no map, such as Classic).
 * Every place that draws a section goes through this.
 */
export function resolveLayout<S extends z.ZodType>(
  def: SectionDef<S>,
  theme: ThemeId,
  variant: string
): Layout<z.infer<S>> | undefined {
  const offered = layoutsFor(def, theme);
  return offered[variant] ?? (offered === def.variants ? undefined : Object.values(offered)[0]);
}
