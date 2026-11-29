import { z } from 'zod';
import { AssetId, HexColor, Href, ImageRef, MARKS_LINK, Slug } from './primitives';

export const SCHEMA_VERSION = 34;

const text = (max: number) => z.string().max(max);
const Intensity = z.number().int().min(0).max(100);
const DecorColor = z.union([z.enum(['border', 'accent']), HexColor]);

/**
 * Hero games (hero content `game`). Added in schema version 4. A new id is a schema change: raise
 * SCHEMA_VERSION and add a line to `migrate`. Each id needs a module in packages/sections/src/hero/games/.
 */
export const GAME_IDS = [
  'pairs',
  'football',
  'volleyball',
  'cricket',
  'runner',
  'fold',
  'anvil',
  'snake',
  'chase'
] as const;
export type GameId = (typeof GAME_IDS)[number];

export const THEME_IDS = ['classic', 'terminal', 'forge', 'paper', 'studio'] as const;
export const SECTION_KINDS = [
  'hero',
  'about',
  'socials',
  'experience',
  'projects',
  'skills',
  'education',
  'activity',
  'testimonials',
  'clients',
  'open-source',
  'showcase',
  'writing',
  'services',
  'stats',
  'certificates',
  'contact',
  'custom',
  // Added in schema version 3.
  'gallery',
  // Added in schema version 21.
  'highlights',
  'blog',
  // Added in schema version 30.
  'video'
] as const;
export const SOCIAL_KINDS = [
  'github',
  'gitlab',
  'linkedin',
  'x',
  'bluesky',
  'mastodon',
  'instagram',
  'youtube',
  'dribbble',
  'behance',
  'codepen',
  'stackoverflow',
  'medium',
  'devto',
  'huggingface',
  'website',
  'email',
  'rss',
  // Added in schema version 2.
  'facebook',
  'threads',
  'tiktok',
  'twitch',
  'discord',
  'telegram',
  'whatsapp',
  'reddit',
  'pinterest',
  'spotify',
  'soundcloud',
  'vimeo',
  'figma',
  'kaggle',
  'npm',
  'bitbucket',
  'hashnode',
  'producthunt',
  'researchgate',
  'orcid',
  'patreon',
  'phone',
  'calendar'
] as const;

export const ThemeId = z.enum(THEME_IDS);
export const SectionKind = z.enum(SECTION_KINDS);
export const SocialKind = z.enum(SOCIAL_KINDS);
export const PanelFrame = z.enum(['hairline', 'open', 'header', 'brackets']);
export const Density = z.enum(['compact', 'comfortable', 'airy']);

export const CustomPalette = z.strictObject({ kind: z.literal('custom'), base: HexColor, accent: HexColor });

/**
 * Swappable parts of the page look. Added in schema version 3. Each list starts with the default,
 * which is the look the theme had before this block existed.
 */
export const STYLE_OPTIONS = {
  avatar: ['circle', 'rounded', 'square', 'hexagon', 'blob'],
  avatarRing: ['spin', 'glow', 'solid', 'dashed', 'none'],
  button: ['classic', 'solid', 'outline', 'soft', 'brutal'],
  buttonHover: ['sheen', 'lift', 'glow', 'grow', 'none'],
  iconHover: ['none', 'bounce', 'spin', 'wiggle', 'pop'],
  card: ['lines', 'bordered', 'shadow', 'glass', 'plain'],
  tag: ['mono', 'pill', 'outline', 'solid', 'plain'],
  title: ['classic', 'plain', 'underline', 'bar', 'highlight'],
  entrance: ['fade', 'slide', 'zoom', 'blur', 'none'],
  nodes: ['square', 'dot', 'ring', 'plus', 'none'],
  background: ['wash', 'flat', 'gradient', 'aurora', 'horizon'],
  canvas: ['none', 'particles', 'stars', 'waves', 'rain'],
  modeSwitch: ['lens', 'circle', 'square', 'triangle', 'diamond', 'wipe']
} as const;
export type StylePart = keyof typeof STYLE_OPTIONS;
export const STYLE_PARTS = Object.keys(STYLE_OPTIONS) as StylePart[];

export const Style = z.strictObject({
  avatar: z.enum(STYLE_OPTIONS.avatar).optional(),
  avatarRing: z.enum(STYLE_OPTIONS.avatarRing).optional(),
  button: z.enum(STYLE_OPTIONS.button).optional(),
  buttonHover: z.enum(STYLE_OPTIONS.buttonHover).optional(),
  iconHover: z.enum(STYLE_OPTIONS.iconHover).optional(),
  card: z.enum(STYLE_OPTIONS.card).optional(),
  tag: z.enum(STYLE_OPTIONS.tag).optional(),
  title: z.enum(STYLE_OPTIONS.title).optional(),
  entrance: z.enum(STYLE_OPTIONS.entrance).optional(),
  nodes: z.enum(STYLE_OPTIONS.nodes).optional(),
  background: z.enum(STYLE_OPTIONS.background).optional(),
  canvas: z.enum(STYLE_OPTIONS.canvas).optional(),
  /** How the light and dark switch reveals the new mode (schema version 13). */
  modeSwitch: z.enum(STYLE_OPTIONS.modeSwitch).optional()
});

/** Colours the person picks for single parts. Added in schema version 9. A missing key keeps the theme's colour. */
export const LookColors = z.strictObject({
  /** The moving background (look.style.canvas). Default: the accent. */
  canvas: HexColor.optional(),
  /** Own colours for single parts. The theme moves each toward black or white until its text passes AA. */
  avatarRing: HexColor.optional(),
  button: HexColor.optional(),
  tag: HexColor.optional(),
  title: HexColor.optional()
});

/**
 * Each theme's own choices (schema version 15). A theme reads only its own key and ignores the others, so a
 * visitor's switch (look.visitorThemes) keeps every theme's choices. Each list starts with its default.
 */
export const ThemeOptions = z.strictObject({
  terminal: z
    .strictObject({
      /** The prompt in the nav line. Lowercase latin, never translated. Default guest@portfolio. */
      prompt: z
        .string()
        .regex(/^[a-z0-9._-]{1,24}@[a-z0-9._-]{1,24}$/)
        .optional(),
      cursor: z.enum(['block', 'bar', 'underline']).optional()
    })
    .optional(),
  forge: z
    .strictObject({
      spotlight: z.enum(['soft', 'strong', 'off']).optional(),
      sparks: z.enum(['some', 'many', 'none']).optional(),
      nameplate: z.enum(['pixel', 'outline', 'embossed', 'plain']).optional()
    })
    .optional(),
  paper: z
    .strictObject({
      columns: z.enum(['two', 'one', 'three']).optional(),
      dropCap: z.boolean().optional(),
      rule: z.enum(['hair', 'medium', 'heavy']).optional()
    })
    .optional(),
  studio: z
    .strictObject({
      /** How many of the palette's 6 tile colours the board uses. */
      tiles: z.enum(['four', 'three', 'five', 'six']).optional(),
      marquee: z.boolean().optional()
    })
    .optional()
});
export type ThemeOptions = z.infer<typeof ThemeOptions>;
type OptionTheme = keyof ThemeOptions;

/** What each theme option is when left out: an enum's first choice, and these for the text and on/off ones. */
export const THEME_OPTION_DEFAULTS = {
  terminal: { prompt: 'guest@portfolio', cursor: 'block' },
  forge: { spotlight: 'soft', sparks: 'some', nameplate: 'pixel' },
  paper: { columns: 'two', dropCap: true, rule: 'hair' },
  studio: { tiles: 'four', marquee: false }
} as const satisfies { [T in OptionTheme]-?: Required<NonNullable<ThemeOptions[T]>> };

/** A theme's own choices with every default filled in; empty for a theme without any (Classic). */
export function themeOptionValues(options: ThemeOptions | undefined, theme: string): Record<string, string | boolean> {
  if (!Object.hasOwn(THEME_OPTION_DEFAULTS, theme)) return {};
  return { ...THEME_OPTION_DEFAULTS[theme as OptionTheme], ...options?.[theme as OptionTheme] };
}

export const Look = z.strictObject({
  theme: ThemeId,
  mode: z.enum(['light', 'dark', 'system']),
  palette: z.union([Slug, CustomPalette]),
  fonts: Slug,
  radius: z.enum(['sharp', 'soft', 'round', 'pill']),
  density: Density,
  width: z.enum(['narrow', 'standard', 'wide']),
  motion: z.enum(['none', 'subtle', 'lively']),
  style: Style.optional(),
  colors: LookColors.optional(),
  /**
   * Other built themes a visitor may switch to with a button on the page. Added in schema version 11. Each shows
   * with its own defaults, first palette and first font pair; `theme` stays the one the page opens with.
   */
  visitorThemes: z.array(ThemeId).max(3).optional(),
  /** Each theme's own choices (schema version 15). */
  themeOptions: ThemeOptions.optional(),
  /**
   * The page's base text size in px (schema version 31): every text, button and tag scales with it, in every theme.
   * Unset is 16.
   */
  textSize: z.number().int().min(12).max(24).optional()
});

export const Decor = z.strictObject({
  frame: z.strictObject({
    variant: z.enum(['rails', 'outline', 'brackets', 'none']),
    intensity: Intensity,
    color: DecorColor
  }),
  grid: z.strictObject({
    variant: z.enum(['lines', 'dots', 'blueprint', 'crosshair', 'none']),
    size: z.union([z.literal(24), z.literal(32), z.literal(48)]),
    intensity: Intensity,
    color: DecorColor
  }),
  rulers: z.strictObject({
    variant: z.enum(['top', 'left', 'both', 'none']),
    unit: z.enum(['px', 'cm']),
    intensity: Intensity,
    color: DecorColor
  }),
  texture: z.strictObject({ variant: z.enum(['none', 'noise', 'scanlines', 'grain']), intensity: Intensity }),
  nodes: z.strictObject({
    variant: z.enum(['pixels', 'plus', 'dots', 'none']),
    intensity: Intensity,
    color: DecorColor
  }),
  pointer: z.strictObject({
    variant: z.enum(['none', 'spotlight', 'crosshair', 'magnetic', 'trail']),
    intensity: Intensity
  }),
  background: z.strictObject({
    variant: z.enum(['flat', 'wash', 'mesh', 'image']),
    image: ImageRef.optional(),
    blur: z.number().int().min(0).max(40),
    dim: Intensity,
    intensity: Intensity
  })
});

export const Chrome = z.strictObject({
  nav: z.enum(['top', 'pill', 'rail', 'floating']),
  footer: z.enum(['line', 'columns', 'signature', 'none']),
  dock: z.enum(['none', 'pill', 'command', 'themed']),
  separator: z.enum(['hatch', 'line', 'dotted', 'ruler', 'none']),
  /** Section ids shown in the nav, in order. Unset: the shell's own four. Unknown or disabled ids are skipped. Added in schema version 19. */
  navSections: z
    .array(z.string().regex(/^[a-z][a-z0-9-]{0,63}$/))
    .max(8)
    .refine((ids) => new Set(ids).size === ids.length, { message: 'Each id once' })
    .optional()
});

export const SectionStyle = z.strictObject({
  accent: HexColor.optional(),
  align: z.enum(['left', 'center']).optional(),
  density: Density.optional(),
  frame: PanelFrame.optional()
});

export const SectionInstance = z.strictObject({
  /** Also the page anchor (#id), so it follows the anchor grammar. `main` and `*-title` are taken by the page. */
  id: z
    .string()
    .regex(/^[a-z][a-z0-9-]{0,63}$/, { message: 'Use lowercase letters, numbers and dashes, starting with a letter' })
    .refine((id) => id !== 'main' && !id.endsWith('-title'), { message: 'This id is reserved' }),
  kind: SectionKind,
  variant: Slug,
  enabled: z.boolean(),
  title: text(120).optional(),
  /** Checked by the section kind's own schema (see packages/sections). */
  content: z.unknown(),
  style: SectionStyle.optional(),
  /** The full list on its own page at /<id>/; the home page shows the first few items and a View all link. */
  page: z.boolean().optional()
});

/** How many items of a section with its own page the home page shows, and how many blog posts. */
export const HOME_ITEMS = 6;
export const HOME_POSTS = 3;

/**
 * Whether a section has its own page at /<id>/: enabled, `page` set, and a list of `items`. A blog never does: its
 * list page is /blog/. The one rule behind the routes, the sitemap, the metadata and the View all link.
 */
export const hasOwnPage = (s: SectionInstance) =>
  s.enabled && s.page === true && s.kind !== 'blog' && Array.isArray((s.content as { items?: unknown } | null)?.items);

const isTimeZone = (tz: string) => {
  try {
    new Intl.DateTimeFormat('en', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
};

export const Profile = z.strictObject({
  name: text(80).min(1),
  /** The name the person goes by ("Hassaan"), set large where a theme shows one name (schema version 33). */
  shortName: text(40).min(1).optional(),
  headline: text(160),
  flipHeadlines: z.array(text(160)).max(8).optional(),
  /** Paragraphs in the safe Markdown subset: **bold**, *italic*, [link](https://...), lists. */
  bio: z.array(text(2000).describe(MARKS_LINK)).max(10),
  avatar: ImageRef.optional(),
  location: text(80).optional(),
  email: z.email().optional(),
  availability: text(120).optional(),
  timeZone: z.string().refine(isTimeZone, { message: 'Use an IANA time zone like Europe/Berlin' }).optional(),
  socials: z.array(z.strictObject({ kind: SocialKind, handle: text(120), href: Href })).max(20)
});

/** BCP 47 language tag, for example en, en-GB, pt-BR. Letters and dashes only, so it is also a safe folder name. */
export const LanguageTag = z.string().regex(/^[a-z]{2,3}(-[A-Z][a-z]{3})?(-[A-Z]{2})?$/);

export const Site = z.strictObject({
  title: text(120).min(1),
  description: text(300),
  url: z.url({ protocol: /^https$/ }).optional(),
  language: LanguageTag,
  ogImage: ImageRef.optional(),
  favicon: ImageRef.optional(),
  /** Shown in the top bar instead of the avatar. Added in schema version 2. */
  logo: ImageRef.optional(),
  /** A PDF CV uploaded to apps/site/public/uploads. Added in schema version 19. */
  cv: z.strictObject({ path: z.string().regex(/^uploads\/[a-z0-9-]+\.pdf$/) }).optional(),
  /** false leaves out the small "Built with PortfolioForge" link in the footer; unset shows it. Added in schema version 34. */
  credit: z.boolean().optional().meta({ default: true })
});

export const AssetMeta = z
  .strictObject({
    /** A picture, or a short MP4 video (a gallery picture or a project's, with `poster`). */
    path: z.string().regex(/^uploads\/[a-z0-9-]+\.(webp|avif|png|jpg|gif|svg|mp4)$/),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    alt: text(300),
    decorative: z.boolean(),
    bytes: z.number().int().nonnegative(),
    /** Tiny blurred preview shown while the image loads. */
    placeholder: z
      .string()
      .regex(/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/)
      .max(4000)
      .optional(),
    /** Crop focal point, 0 to 1 from the top left. */
    focal: z.strictObject({ x: z.number().min(0).max(1), y: z.number().min(0).max(1) }).optional(),
    /** A video's still picture (an upload id), shown before it plays and when it does not play. */
    poster: AssetId.optional()
  })
  .refine((a) => a.decorative || a.alt.trim().length > 0, {
    message: 'Add alt text or mark the image as decorative',
    path: ['alt']
  });

/**
 * One more language of the site, shown at /<language>/. Each text of the page in the main language maps to its
 * translation; a text with no entry shows in the main language. Added in schema version 14.
 */
export const Translation = z.strictObject({
  language: LanguageTag,
  texts: z
    .record(z.string().min(1).max(2000), z.string().min(1).max(2000))
    .refine((t) => Object.keys(t).length <= 2000, { message: 'Keep 2000 or fewer texts' })
});

/** The cards a GitHub profile README can show, each drawn from the page's own content. Added in schema version 27. */
export const README_CARDS = [
  'header',
  'bio',
  'links',
  'skills',
  'stats',
  'experience',
  'projects',
  'education'
] as const;

/**
 * The GitHub profile README's own blocks, in order: a card from the page (on or off) or the person's own text,
 * which only the README shows. The site never reads this. Without it the README shows every card. Added in
 * schema version 27.
 */
const cardTitle = text(120);
const words = (max: number) => z.array(text(max).min(1)).max(80);

/**
 * The README's own copy of a card's content, which only the README shows: each card starts from the page
 * ("Edit for README" in the builder copies it) and then changes on its own. A card without one follows the page.
 * The limits hold everything the page can give, so a copy is always valid. Added in schema version 28.
 */
export const ReadmeOwn = z.strictObject({
  header: z.strictObject({ name: text(80).min(1), headline: text(160) }).optional(),
  bio: z.strictObject({ bio: z.array(text(2000).describe(MARKS_LINK)).max(10) }).optional(),
  links: z
    .strictObject({
      links: z.array(z.strictObject({ label: text(60).min(1), handle: text(200), href: Href })).max(21)
    })
    .optional(),
  skills: z.strictObject({ title: cardTitle, skills: words(40) }).optional(),
  stats: z
    .strictObject({
      title: cardTitle,
      items: z
        .array(
          z.strictObject({
            label: text(60).min(1),
            number: z.number().min(0).max(1_000_000_000),
            suffix: text(8).optional()
          })
        )
        .max(8)
    })
    .optional(),
  experience: z
    .strictObject({
      title: cardTitle,
      items: z
        .array(
          z.strictObject({
            title: text(120).min(1),
            company: text(80),
            where: text(120),
            start: text(20),
            end: text(20)
          })
        )
        .max(240)
    })
    .optional(),
  projects: z
    .strictObject({
      title: cardTitle,
      items: z
        .array(
          z.strictObject({
            title: text(80).min(1),
            role: text(120),
            description: text(1000),
            skills: z.array(text(40).min(1)).max(20),
            link: Href.optional()
          })
        )
        .max(40)
    })
    .optional(),
  education: z
    .strictObject({
      title: cardTitle,
      items: z
        .array(z.strictObject({ school: text(120).min(1), degree: text(160), start: text(12), end: text(12) }))
        .max(20),
      certifications: z.array(z.strictObject({ title: text(160).min(1), by: text(80), date: text(20) })).max(30)
    })
    .optional()
});
export type ReadmeOwn = z.infer<typeof ReadmeOwn>;

/**
 * The README's own design (schema version 29): the look parts its cards draw. Without it the cards wear the site's
 * `look`. Every part is set, so the site's look never mixes in.
 */
export const ReadmeLook = Look.pick({
  theme: true,
  mode: true,
  palette: true,
  radius: true,
  motion: true,
  colors: true,
  themeOptions: true
});
export type ReadmeLook = z.infer<typeof ReadmeLook>;

export const Readme = z
  .strictObject({
    look: ReadmeLook.optional(),
    /** true adds a `# name` line at the top. Left out, there is none: the header card shows the name already. */
    name: z.boolean().optional(),
    /** false leaves out the accent bar beside the name on the header card (Classic) and the rule under it (Midnight). */
    bar: z.boolean().optional(),
    /**
     * The person's own README.md, in place of the one made from the blocks. The cards it names are still
     * written, with their content and design.
     */
    markdown: text(50000).optional(),
    own: ReadmeOwn.optional(),
    blocks: z
      .array(
        z.discriminatedUnion('type', [
          z.strictObject({ type: z.literal('card'), card: z.enum(README_CARDS), on: z.boolean() }),
          z.strictObject({
            type: z.literal('text'),
            on: z.boolean(),
            title: text(120).optional(),
            body: z.array(text(2000).describe(MARKS_LINK)).min(1).max(20)
          })
        ])
      )
      .max(24)
  })
  .superRefine((readme, ctx) => {
    const seen = new Set<string>();
    let texts = 0;
    readme.blocks.forEach((b, i) => {
      if (b.type === 'text') {
        if (++texts > 12)
          ctx.addIssue({ code: 'custom', message: 'Keep 12 or fewer text blocks', path: ['blocks', i] });
        return;
      }
      if (seen.has(b.card)) ctx.addIssue({ code: 'custom', message: 'Duplicate card', path: ['blocks', i, 'card'] });
      seen.add(b.card);
    });
  });

export const PortfolioConfig = z
  .strictObject({
    schemaVersion: z.literal(SCHEMA_VERSION),
    profile: Profile,
    site: Site,
    look: Look,
    decor: Decor,
    chrome: Chrome,
    sections: z.array(SectionInstance).max(60),
    assets: z.record(
      AssetId.refine((id) => !id.startsWith('builtin:'), { message: 'Reserved prefix' }),
      AssetMeta
    ),
    translations: z.array(Translation).max(7).optional(),
    readme: Readme.optional()
  })
  .superRefine((config, ctx) => {
    const tags = new Set([config.site.language]);
    config.translations?.forEach((t, i) => {
      if (tags.has(t.language))
        ctx.addIssue({
          code: 'custom',
          message:
            t.language === config.site.language ? 'This is the main language (site.language)' : 'Duplicate language',
          path: ['translations', i, 'language']
        });
      tags.add(t.language);
    });
    const seen = new Set<string>();
    config.sections.forEach((s, i) => {
      if (seen.has(s.id))
        ctx.addIssue({ code: 'custom', message: 'Duplicate section id', path: ['sections', i, 'id'] });
      seen.add(s.id);
    });
    const refs: [string, (string | number)[]][] = [];
    if (config.profile.avatar) refs.push([config.profile.avatar.asset, ['profile', 'avatar', 'asset']]);
    if (config.site.ogImage) refs.push([config.site.ogImage.asset, ['site', 'ogImage', 'asset']]);
    if (config.site.favicon) refs.push([config.site.favicon.asset, ['site', 'favicon', 'asset']]);
    if (config.site.logo) refs.push([config.site.logo.asset, ['site', 'logo', 'asset']]);
    if (config.decor.background.image)
      refs.push([config.decor.background.image.asset, ['decor', 'background', 'image', 'asset']]);
    for (const [id, path] of refs)
      if (!id.startsWith('builtin:') && !(id in config.assets))
        ctx.addIssue({ code: 'custom', message: `Unknown asset "${id}"`, path });
  });

export type PortfolioConfig = z.infer<typeof PortfolioConfig>;
export type Profile = z.infer<typeof Profile>;
export type Look = z.infer<typeof Look>;
export type Decor = z.infer<typeof Decor>;
export type Chrome = z.infer<typeof Chrome>;
export type SectionInstance = z.infer<typeof SectionInstance>;
export type SectionStyle = z.infer<typeof SectionStyle>;
export type AssetMeta = z.infer<typeof AssetMeta>;
export type Translation = z.infer<typeof Translation>;
export type Readme = z.infer<typeof Readme>;
export type ReadmeCard = (typeof README_CARDS)[number];
export type ThemeId = z.infer<typeof ThemeId>;
export type SectionKind = z.infer<typeof SectionKind>;
export type SocialKind = z.infer<typeof SocialKind>;
export type CustomPalette = z.infer<typeof CustomPalette>;
