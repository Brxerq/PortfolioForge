import { Fragment, type ReactNode } from 'react';
import type { ImageRef, Issue, PortfolioConfig, SectionInstance } from '@portfolioforge/schema';
import {
  explain,
  hasOwnPage,
  HOME_ITEMS,
  HOME_POSTS,
  PortfolioConfig as ConfigSchema,
  toIssues
} from '@portfolioforge/schema';
import { DecorLayers, Separator } from '@portfolioforge/decor';
import { getTheme, themes } from '@portfolioforge/themes';
import { CategoryFilter, categoriesOf } from '@portfolioforge/themes/classic';
import { LanguagesProvider, StringsProvider, VisitorShell } from '@portfolioforge/themes/visitor-shell';
import { BUILTINS } from './builtins';
import { Picture } from './picture';
import { resolveLayout, type Layout, type SectionDef, type SectionRegistry } from './section';
import { dirFor, stringsFor, wordsFor } from './strings';
import { visitorConfig, visitorThemes } from './tokens';
import { translateConfig } from './translations';

export type PreparedSection = {
  instance: SectionInstance;
  def: SectionDef;
  variant: string;
  /** What draws it in the config's theme (`resolveLayout`). */
  layout: Layout;
  content: unknown;
};

/** Addresses a section's own page may not take: the blog's list and the folders of the built site. */
const RESERVED_PAGES = ['blog', 'uploads', 'scenes'];
/** Kinds that draw a video in place of a picture (not as a logo); the video section only in its `video` field. */
const VIDEO_KINDS = new Set(['gallery', 'projects', 'video']);
const VIDEO_ONLY = 'A video can only be a gallery picture, a project picture or the video of a video section';

/** Checks each enabled section against its kind's schema. Returns parsed content or issues with paths. */
export function prepareSections(config: PortfolioConfig, registry: SectionRegistry) {
  const sections: PreparedSection[] = [];
  const issues: Issue[] = [];
  config.sections.forEach((instance, i) => {
    if (!instance.enabled) return;
    const at = (p: string) => `sections[${i}]${p}`;
    const def = registry[instance.kind];
    if (!def)
      return void issues.push({ path: at('.kind'), message: `No section kind "${instance.kind}" is installed` });
    const knownVariant = instance.variant in def.variants;
    if (!knownVariant)
      issues.push({
        path: at('.variant'),
        message: `Unknown variant "${instance.variant}". Use one of: ${Object.keys(def.variants).join(', ')}`
      });
    const parsed = def.schema.safeParse(instance.content, { error: explain });
    if (!parsed.success)
      return void issues.push(
        ...toIssues(parsed.error).map((x) => ({
          ...x,
          path: at(x.path === '(root)' ? '.content' : `.content.${x.path}`)
        }))
      );
    if (!knownVariant) return;
    const layout = resolveLayout(def, config.look.theme, instance.variant)!;
    sections.push({ instance, def, variant: instance.variant, layout, content: parsed.data });
  });
  return { sections, issues };
}

/** Is the theme built, and is the palette one of its own (or own colours, where the theme takes them)? */
function themeIssues(look: Pick<PortfolioConfig['look'], 'theme' | 'palette'>, at: string): Issue[] {
  const theme = themes[look.theme];
  if (!theme)
    return [
      {
        path: `${at}.theme`,
        message: `Theme "${look.theme}" is not built yet. Use one of: ${Object.keys(themes).join(', ')}`
      }
    ];
  if (typeof look.palette === 'string' ? !theme.palettes.some((p) => p.id === look.palette) : !theme.customPalette)
    return [
      {
        path: `${at}.palette`,
        message: `Use one of the ${theme.id} palettes: ${theme.palettes.map((p) => p.id).join(', ')}`
      }
    ];
  return [];
}

/**
 * Everything the schema cannot know on its own: is this theme, palette, font pair or built-in picture
 * installed, and does each section's content fit its kind. Nothing may fall back silently.
 */
export function renderIssues(config: PortfolioConfig, registry: SectionRegistry): Issue[] {
  const issues: Issue[] = [];
  const { look } = config;
  const theme = themes[look.theme];
  issues.push(...themeIssues(look, 'look'));
  // The README's own design (readme.look) follows the same rule.
  if (config.readme?.look) issues.push(...themeIssues(config.readme.look, 'readme.look'));
  if (theme && !theme.fonts.some((f) => f.id === look.fonts))
    issues.push({ path: 'look.fonts', message: `Use one of: ${theme.fonts.map((f) => f.id).join(', ')}` });
  look.visitorThemes?.forEach((id, i, list) => {
    const path = `look.visitorThemes[${i}]`;
    if (!themes[id])
      issues.push({ path, message: `Theme "${id}" is not built yet. Use one of: ${Object.keys(themes).join(', ')}` });
    else if (id === look.theme)
      issues.push({ path, message: `"${id}" is the page's own theme (look.theme). List only the other themes` });
    else if (list.indexOf(id) < i) issues.push({ path, message: `"${id}" is listed twice` });
  });
  const refs: [ImageRef | undefined, string][] = [
    [config.profile.avatar, 'profile.avatar.asset'],
    [config.site.ogImage, 'site.ogImage.asset'],
    [config.site.favicon, 'site.favicon.asset'],
    [config.site.logo, 'site.logo.asset'],
    [config.decor.background.image, 'decor.background.image.asset']
  ];
  const isVideo = (id: string) => config.assets[id]?.path.endsWith('.mp4') ?? false;
  for (const [id, meta] of Object.entries(config.assets))
    if (meta.poster && (!config.assets[meta.poster] || isVideo(meta.poster)))
      issues.push({ path: `assets.${id}.poster`, message: 'The poster must be an uploaded picture' });
  for (const [ref, path] of refs) if (ref && isVideo(ref.asset)) issues.push({ path, message: VIDEO_ONLY });
  for (const [ref, path] of refs)
    if (ref?.asset.startsWith('builtin:') && !(ref.asset.slice(8) in BUILTINS))
      issues.push({
        path,
        message: `No built-in picture "${ref.asset}". Use one of: ${Object.keys(BUILTINS)
          .map((id) => `builtin:${id}`)
          .join(', ')}`
      });
  // Pictures inside sections (covers, logos, galleries): the schema cannot see into section content.
  config.sections.forEach((s, i) =>
    eachPicture(s.content, `sections[${i}].content`, (id, path) => {
      if (id.startsWith('builtin:') ? !(id.slice(8) in BUILTINS) : !(id in config.assets))
        issues.push({
          path,
          message: id.startsWith('builtin:') ? `No built-in picture "${id}"` : `Unknown asset "${id}"`
        });
      else if (s.kind === 'video' ? path.endsWith('.content.video.asset') !== isVideo(id) : false)
        issues.push({
          path,
          message: isVideo(id) ? VIDEO_ONLY : 'Pick an uploaded MP4 video here; a picture goes in "poster"'
        });
      else if (isVideo(id) && (!VIDEO_KINDS.has(s.kind) || path.endsWith('.logo.asset')))
        issues.push({ path, message: VIDEO_ONLY });
    })
  );
  // A post's slug is its address (/blog/<slug>/), so two blog sections on the page may not share one. Inside one
  // section the kind's own schema checks it.
  const slugs = new Map<string, number>();
  config.sections.forEach((s, i) => {
    const items = s.kind === 'blog' && s.enabled ? (s.content as { items?: unknown } | null)?.items : undefined;
    if (!Array.isArray(items)) return;
    items.forEach((item: { slug?: unknown } | null, j) => {
      const slug = item?.slug;
      if (typeof slug !== 'string') return;
      if ((slugs.get(slug) ?? i) !== i)
        issues.push({
          path: `sections[${i}].content.items[${j}].slug`,
          message: 'A post in another blog section has this slug'
        });
      else slugs.set(slug, i);
    });
  });
  // A section's own page is /<id>/, beside the language pages (/<tag>/), the blog's list (/blog/) and the files.
  const tags = (config.translations ?? []).map((t) => t.language.toLowerCase());
  config.sections.forEach((s, i) => {
    if (s.page !== true) return;
    const path = `sections[${i}].page`;
    if (s.kind === 'blog' || !Array.isArray((s.content as { items?: unknown } | null)?.items))
      issues.push({ path, message: 'Only a section with a list of items can have its own page. The blog has /blog/' });
    else if (RESERVED_PAGES.includes(s.id) || /^[a-z]{2,3}$/.test(s.id) || tags.includes(s.id))
      issues.push({
        path: `sections[${i}].id`,
        message: `A section with its own page needs another id: "${s.id}" is taken by a page of the site (blog, a language of 2 or 3 letters, uploads, scenes)`
      });
  });
  return [...issues, ...prepareSections(config, registry).issues, ...translationIssues(config, registry)];
}

/**
 * Each language's page must be as valid as the main one: its texts are applied and the result is checked by the
 * same schemas, so the limits, the plain-text rules and the link rules hold in every language.
 */
function translationIssues(config: PortfolioConfig, registry: SectionRegistry): Issue[] {
  return (config.translations ?? []).flatMap((t, i) => {
    // The list itself is checked on the main config; on a language's page it names that page's own language.
    const page = { ...translateConfig(config, t.language, registry), translations: undefined };
    const parsed = ConfigSchema.safeParse(page, { error: explain });
    const found = parsed.success ? prepareSections(page, registry).issues : toIssues(parsed.error);
    return found.map((x) => ({
      path: `translations[${i}].texts`,
      message: `${t.language}, at ${x.path}: ${x.message}`
    }));
  });
}

/** Calls `visit` for every `{ asset: id }` in a value, with the path to its `asset` key. */
function eachPicture(value: unknown, path: string, visit: (id: string, path: string) => void) {
  if (Array.isArray(value)) value.forEach((v, i) => eachPicture(v, `${path}[${i}]`, visit));
  else if (value && typeof value === 'object')
    for (const [k, v] of Object.entries(value)) {
      if (k === 'asset' && typeof v === 'string') visit(v, `${path}.asset`);
      else eachPicture(v, `${path}.${k}`, visit);
    }
}

export class ConfigError extends Error {
  constructor(public issues: Issue[]) {
    super(`portfolio.config.json is not valid:\n${issues.map((i) => `  ${i.path}: ${i.message}`).join('\n')}`);
  }
}

/** The whole page body for a config. Throws ConfigError so a build never ships a broken page. */
export function Page({
  config: main,
  registry,
  basePath = '',
  language,
  path = '',
  only,
  cut = true,
  children
}: {
  config: PortfolioConfig;
  registry: SectionRegistry;
  basePath?: string;
  /** Which language's page to draw (a tag of `translations`); the main language when left out. */
  language?: string;
  /** The page's address under its language's page, such as `blog/<slug>/`: the language links keep it. */
  path?: string;
  /** The ids of the sections drawn alone and in full: a section's own page (`[id]`) or the blog's list page. */
  only?: string[];
  /** Whether the home page shows the first few items of a section with its own page. The builder's preview shows all. */
  cut?: boolean;
  /** Drawn in place of the sections, inside the theme's shell: a page of the site that is not the sections (a blog post). */
  children?: ReactNode;
}) {
  const issues = renderIssues(main, registry);
  if (issues.length) throw new ConfigError(issues);
  const config = translateConfig(main, language ?? main.site.language, registry);
  const languages = languageLinks(main, config.site.language, basePath, path);
  return (
    <LanguagesProvider value={languages}>
      <Body
        config={config}
        registry={registry}
        basePath={basePath}
        home={homeOf(main, config.site.language, basePath)}
        only={only}
        cut={cut && !only}
      >
        {children}
      </Body>
    </LanguagesProvider>
  );
}

/** The name of a language in that language (العربية, 简体中文), or the tag where the platform has no name. */
function nativeName(tag: string) {
  try {
    return new Intl.DisplayNames([tag], { type: 'language' }).of(tag) ?? tag;
  } catch {
    return tag;
  }
}

/** The address of a language's page: the main language at the site root, each other at /<tag>/. */
export const homeOf = (main: PortfolioConfig, tag: string, basePath = '') =>
  tag === main.site.language ? `${basePath}/` : `${basePath}/${tag}/`;

/** The visitor's language links, each to this page (`path`) in that language. None for one language. */
function languageLinks(config: PortfolioConfig, current: string, basePath = '', path = '') {
  const tags = (config.translations ?? []).map((t) => t.language);
  if (!tags.length) return [];
  return [config.site.language, ...tags].map((tag) => ({
    tag,
    name: nativeName(tag),
    href: `${homeOf(config, tag, basePath)}${path}`,
    current: tag === current
  }));
}

/** The page's background picture (decor.background image), when one is set. */
function backdrop(config: PortfolioConfig, basePath: string) {
  const image = config.decor.background.image;
  if (config.decor.background.variant !== 'image' || !image) return undefined;
  return <Picture image={image} assets={config.assets} basePath={basePath} fallbackAlt="" className="pf-bg-picture" />;
}

/** The sections of a config, with the separators between them, drawn for the config's own theme. */
function drawSections(
  config: PortfolioConfig,
  sections: PreparedSection[],
  basePath: string,
  home: string,
  titleOf: (p: PreparedSection) => string,
  cut: boolean
) {
  const strings = stringsFor(config.site.language);
  const words = wordsFor(config.look.theme, config.site.language);
  const theme = getTheme(config.look.theme);
  const { Shell, Divider } = theme;
  const page = sections.map(({ instance, content }) => ({ id: instance.id, kind: instance.kind, content }));
  // A theme's own divider stands in for the hatch separator; its joined kinds sit against the section above.
  const separator: ReactNode =
    Divider && config.chrome.separator === 'hatch' ? <Divider /> : <Separator kind={config.chrome.separator} />;
  const body = (
    <>
      {sections.map((prepared, i) => {
        const { instance, variant, layout } = prepared;
        const { Component } = layout;
        const headingId = `${instance.id}-title`;
        const { content, more } = cut ? homeCut(instance, prepared.content, home) : { content: prepared.content };
        const items = (content as { items?: unknown }).items;
        const categories = Array.isArray(items) ? items.map((item) => (item as { category?: string })?.category) : [];
        const drawn = (
          <Component
            content={content}
            style={instance.style}
            tokens={config.look}
            ctx={{
              profile: config.profile,
              assets: config.assets,
              basePath,
              home,
              cv: config.site.cv?.path,
              strings,
              words,
              language: config.site.language,
              dir: dirFor(config.site.language),
              headingId,
              title: titleOf(prepared),
              sections: page
            }}
          />
        );
        return (
          <Fragment key={instance.id}>
            {i > 0 && !(Shell && theme.joined?.includes(instance.kind)) && separator}
            <section
              id={instance.id}
              className="pf-section"
              data-kind={instance.kind}
              data-variant={variant}
              data-align={instance.style?.align}
              data-density={instance.style?.density}
              data-frame={instance.style?.frame}
              // Its colours are in the token CSS (sectionAccentCss), readable in light and dark.
              data-accent={instance.style?.accent ? '' : undefined}
              aria-labelledby={headingId}
            >
              {categoriesOf(categories).length > 1 ? (
                <CategoryFilter categories={categories}>{drawn}</CategoryFilter>
              ) : (
                drawn
              )}
              {more && (
                <p className="pf-view-all mt-4 text-sm">
                  <a className="link" href={more}>
                    {strings.shell.viewAll}
                  </a>
                </p>
              )}
            </section>
          </Fragment>
        );
      })}
    </>
  );
  return { body, separator };
}

/**
 * What the home page draws of a section: the newest few posts of a blog (the others as drafts, so each keeps its
 * index) or the first few items of a section with its own page, and the address of the full list when some are left.
 */
function homeCut(instance: SectionInstance, content: unknown, home: string): { content: unknown; more?: string } {
  const list = content as Record<string, unknown>;
  const items = (content as { items?: unknown }).items;
  if (!Array.isArray(items)) return { content };
  if (instance.kind === 'blog') {
    const listed = items
      .map((post: { draft?: boolean; date: string }, i) => ({ post, i }))
      .filter(({ post }) => !post.draft)
      .sort((a, b) => b.post.date.localeCompare(a.post.date));
    if (listed.length <= HOME_POSTS) return { content };
    const keep = new Set(listed.slice(0, HOME_POSTS).map(({ i }) => i));
    const cutItems = items.map((post: object, i) => (keep.has(i) ? post : { ...post, draft: true }));
    return { content: { ...list, items: cutItems }, more: `${home}blog/` };
  }
  if (!hasOwnPage(instance) || items.length <= HOME_ITEMS) return { content };
  return { content: { ...list, items: items.slice(0, HOME_ITEMS) }, more: `${home}${instance.id}/` };
}

function Body({
  config,
  registry,
  basePath,
  home,
  only,
  cut,
  children
}: {
  config: PortfolioConfig;
  registry: SectionRegistry;
  basePath: string;
  home: string;
  only?: string[];
  cut: boolean;
  children?: ReactNode;
}) {
  // A page of its own (`children`) has no sections: the shell's menus list none, so no link points at a part that
  // is not on this page. A section's own page lists only its own.
  const pick = (list: PreparedSection[]) => (only ? list.filter((p) => only.includes(p.instance.id)) : list);
  const own = (children !== undefined && children !== null) || only !== undefined;
  const drawsChildren = children !== undefined && children !== null;
  const sections = drawsChildren ? [] : pick(prepareSections(config, registry).sections);
  const strings = stringsFor(config.site.language);
  const theme = getTheme(config.look.theme);
  const { Shell } = theme;
  // A section with no title of its own is named in the site's language; English when that has no name for it.
  const titleOf = ({ instance, def }: PreparedSection) =>
    instance.title ?? strings.sections[instance.kind] ?? def.label;
  // A section's own page: the person's name as its h1 (the shell draws none on a page of its own, and the hero is not
  // here) and a link back to the section on the home page.
  const back = only && (
    <div className="pf-section pf-back pb-0">
      <h1 className="sr-only">{config.profile.name}</h1>
      <p className="px-4 pt-4 text-sm">
        <a className="link inline-flex min-h-6 items-center" href={`${home}#${only[0]}`}>
          {strings.shell.home}
        </a>
      </p>
    </div>
  );
  // A theme with its own shell draws the skip link, <main>, the frame and the chrome itself.
  if (Shell) {
    const { profile } = config;
    const shared = {
      name: profile.name,
      shortName: profile.shortName,
      // A logo keeps its own shape; an avatar is cropped to a circle.
      avatar: (config.site.logo ?? profile.avatar) && (
        <Picture
          image={(config.site.logo ?? profile.avatar)!}
          assets={config.assets}
          basePath={basePath}
          fallbackAlt=""
          className={config.site.logo ? 'size-8 object-contain' : 'size-8 rounded-[inherit] object-cover'}
          eager
        />
      ),
      logo: Boolean(config.site.logo),
      credit: config.site.credit !== false,
      own,
      ...(profile.location && { location: profile.location }),
      ...(profile.timeZone && { timeZone: profile.timeZone }),
      language: config.site.language,
      socials: profile.socials,
      sections: sections.map((prepared) => ({
        id: prepared.instance.id,
        title: titleOf(prepared),
        kind: prepared.instance.kind
      })),
      strings: strings.shell,
      ...(config.look.themeOptions && { themeOptions: config.look.themeOptions })
    };
    // What differs between the themes a visitor may switch to.
    const chrome = (c: PortfolioConfig) => ({
      rails: c.decor.frame.variant === 'rails',
      footer: c.chrome.footer !== 'none',
      dock: c.chrome.dock !== 'none',
      words: wordsFor(c.look.theme, c.site.language),
      decor: c.decor,
      chrome: c.chrome
    });
    // The page inside the shell for one theme: its layouts, divider, joined kinds and grid.
    const inside = (c: PortfolioConfig, prepared: PreparedSection[]) => {
      if (drawsChildren)
        return (
          <>
            <DecorLayers decor={c.decor} image={backdrop(c, basePath)} />
            {children}
          </>
        );
      const drawn = drawSections(c, prepared, basePath, home, titleOf, cut);
      return (
        <>
          <DecorLayers decor={c.decor} image={backdrop(c, basePath)} />
          {only && back}
          {drawn.body}
          {prepared.length > 0 && drawn.separator}
        </>
      );
    };
    const extras = visitorThemes(config);
    // Each theme a visitor may switch to gets its own section tree; the shell mounts only the active one, so ids
    // stay unique. The server draws the page's own.
    if (extras.length) {
      const bodies = Object.fromEntries(
        extras.map((t) => {
          const c = visitorConfig(config, t);
          return [t.id, inside(c, drawsChildren ? [] : pick(prepareSections(c, registry).sections))];
        })
      );
      return (
        <VisitorShell
          {...shared}
          looks={[
            { id: theme.id, ...chrome(config) },
            ...extras.map((t) => ({ id: t.id, ...chrome(visitorConfig(config, t)) }))
          ]}
          bodies={bodies}
        >
          {inside(config, sections)}
        </VisitorShell>
      );
    }
    return (
      <Shell {...shared} {...chrome(config)}>
        {inside(config, sections)}
      </Shell>
    );
  }
  const body = drawsChildren ? (
    children
  ) : (
    <>
      {only && back}
      {drawSections(config, sections, basePath, home, titleOf, cut).body}
    </>
  );
  return (
    <StringsProvider value={strings.shell}>
      <a className="pf-skip" href="#main">
        {strings.shell.skipToContent}
      </a>
      <DecorLayers decor={config.decor} image={backdrop(config, basePath)} />
      <main id="main" tabIndex={-1} className="pf-column">
        {body}
      </main>
    </StringsProvider>
  );
}
