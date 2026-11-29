import type { ShellStrings } from './shell-strings';
import type { ComponentType, ReactNode } from 'react';
import type {
  Chrome,
  Decor,
  Look,
  Profile,
  SectionKind,
  StylePart,
  ThemeId,
  ThemeOptions
} from '@portfolioforge/schema';

/** The colour half of the token contract (docs/tokens.md). Names are the CSS variables without `--`. */
export const COLOR_TOKENS = [
  'bg',
  'surface',
  'surface-2',
  'fg',
  'fg-muted',
  'border',
  'accent',
  'accent-fg',
  'link',
  'focus',
  'danger',
  'success',
  'hatch',
  'heat-0',
  'heat-1',
  'heat-2',
  'heat-3',
  'heat-4'
] as const;

export type ColorToken = (typeof COLOR_TOKENS)[number];
export type ColorTokens = Record<ColorToken, string>;

export type Palette = { id: string; label: string; light: ColorTokens; dark: ColorTokens };

export type Theme = {
  id: ThemeId;
  label: string;
  /** The first palette is the theme's default. */
  palettes: [Palette, ...Palette[]];
  /** Font pairs the theme can wear. The first is the default. The CSS for each lives in the theme's own styles. */
  fonts: [{ id: string; label: string }, ...{ id: string; label: string }[]];
  /** What picking this theme sets; the user can change each value afterwards. */
  defaults: { look: Partial<Look>; decor: Partial<Decor>; chrome: Partial<Chrome> };
  /**
   * Builds a palette from the user's own two colours (look.palette kind "custom"): the contract tokens
   * and the theme's own rules for data-palette="custom". Without it, a custom palette shows the default.
   */
  customPalette?: (base: string, accent: string) => { palette: Palette; css: string };
  /** Extra rules for the page's token style block, built from the theme's own curated values. */
  css?: string;
  /** The theme's own page around the sections (nav, footer, dock). Without one the engine draws a plain column. */
  Shell?: ComponentType<ShellProps>;
  /** The theme's own divider for the `hatch` separator. */
  Divider?: ComponentType;
  /** Section kinds that sit against the section above, with no divider. */
  joined?: SectionKind[];
  /**
   * The look.style parts this theme draws, which the builder's Design step shows. Default: all of them. Its own
   * choices (look.themeOptions) are the keys of THEME_OPTION_DEFAULTS[id] in the schema.
   */
  parts?: StylePart[];
  /**
   * Design choices the builder does not offer in this theme: ones that draw nothing in it, draw the same as another
   * choice, or do not fit its look. Never a style part's first option (unset means first) or the theme's own default. A config
   * may still hold one: it still draws as before, and the builder still shows the one it holds.
   */
  hide?: HiddenChoices;
};

/** Per look.style part, and per decor frame, footer and dock, the options a theme leaves out of the builder. */
export type HiddenChoices = {
  [P in StylePart]?: readonly NonNullable<NonNullable<Look['style']>[P]>[];
} & {
  frame?: readonly Decor['frame']['variant'][];
  footer?: readonly Chrome['footer'][];
  dock?: readonly Chrome['dock'][];
};

/** The options the builder offers: the theme's hidden ones left out, except the one the config holds now. */
export function offered<T extends string>(
  hidden: readonly string[] | undefined,
  options: readonly T[],
  value: string
): T[] {
  return options.filter((o) => o === value || !hidden?.includes(o));
}

/** What a theme's own page shell gets from the engine. Plain data and ready-made nodes only. */
export type ShellProps = {
  name: string;
  /** The name the person goes by (profile.shortName), for a bar with room for one word. */
  shortName?: string;
  /** The person's picture for the top bar, already drawn: the site logo (site.logo) when there is one. */
  avatar: ReactNode;
  /** True when `avatar` is the site logo, not the person's picture. */
  logo: boolean;
  /** profile.location and profile.timeZone (an IANA zone such as Europe/Berlin), when set. */
  location?: string;
  timeZone?: string;
  /** The page's language tag (site.language, or the translation's on a /<language>/ page). */
  language: string;
  /** The look's decor and chrome as set (frame, rulers, texture, nav, footer, dock, separator). */
  decor: Decor;
  chrome: Chrome;
  socials: Profile['socials'];
  /** The enabled sections in page order, for menus. */
  sections: { id: string; title: string; kind: SectionKind }[];
  /** True on a page that is not the sections (a blog post). It has its own h1, so the shell draws none. */
  own?: boolean;
  rails: boolean;
  footer: boolean;
  dock: boolean;
  /** Draw the small "Built with PortfolioForge" link after the © line (site.credit is not false). */
  credit?: boolean;
  /** The fixed text in the site's language (site.language). */
  strings: ShellStrings;
  /** This theme's own fixed words (`<theme>/strings.ts`) in the site's language, English where one is missing. */
  words: Record<string, string>;
  /**
   * Every theme's own choices (look.themeOptions), when the person set any. Read yours with
   * `themeOptionValues(themeOptions, '<id>')` from the schema: it fills the defaults.
   */
  themeOptions?: ThemeOptions;
  children: ReactNode;
};

/**
 * A raw value one file of a theme folder may use, with its reason (`themes.test.ts` reads each theme's
 * `<theme>/exempt.ts`). `file` is the path inside the theme folder, for example `terminal.css`.
 */
export type TokenExempt = { file: string; value: string; reason: string };
