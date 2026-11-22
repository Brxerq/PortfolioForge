import { plain, README_CARDS, type PortfolioConfig, type ReadmeCard, type ReadmeOwn } from '@portfolioforge/schema';

export type ReadmeBlock = NonNullable<PortfolioConfig['readme']>['blocks'][number];

/**
 * The README's blocks in order. Without `readme`, every card is on, in the order of README_CARDS. A card the list
 * does not name (one added in a later version) is added off, after the card before it in README_CARDS, so the
 * editor can offer it in a sensible place and the person's choices (such as "Header only") stay as they are.
 * Its own file, so the builder's editor can read it without loading the cards and their scenes.
 */
export function readmeBlocks(config: PortfolioConfig): ReadmeBlock[] {
  const blocks = config.readme?.blocks;
  if (!blocks) return README_CARDS.map((card) => ({ type: 'card', card, on: true }));
  const out = [...blocks];
  README_CARDS.forEach((card, i) => {
    if (out.some((b) => b.type === 'card' && b.card === card)) return;
    // Right after the card that comes before it in README_CARDS, so it sits where a reader expects it.
    const before = README_CARDS.slice(0, i);
    const at = out.findLastIndex((b) => b.type === 'card' && before.includes(b.card));
    out.splice(at + 1, 0, { type: 'card', card, on: false });
  });
  return out;
}

type Item = Record<string, unknown>;
/** What a card draws: its `readme.own` copy, in the same shape. */
export type ReadmeData = { [C in ReadmeCard]-?: NonNullable<ReadmeOwn[C]> };

const str = (v: unknown) => (typeof v === 'string' ? v : '');
/** A text that takes marks (`MARKS`), without them: a card and a link label cannot draw them. */
const words = (v: unknown) => plain(str(v));
const list = (v: unknown) => (Array.isArray(v) ? v.filter((i): i is Item => !!i && typeof i === 'object') : []);

/** The first enabled section of a kind: its title and content. Content is not typed here, so each item is checked. */
function section(config: PortfolioConfig, kind: string) {
  const s = config.sections.find((x) => x.enabled && x.kind === kind);
  return { title: s?.title?.trim() ?? '', content: (s?.content ?? {}) as Item };
}

const LABELS: Partial<Record<string, string>> = {
  github: 'GitHub',
  gitlab: 'GitLab',
  linkedin: 'LinkedIn',
  x: 'X',
  youtube: 'YouTube',
  codepen: 'CodePen',
  stackoverflow: 'Stack Overflow',
  devto: 'DEV',
  huggingface: 'Hugging Face',
  tiktok: 'TikTok',
  whatsapp: 'WhatsApp',
  soundcloud: 'SoundCloud',
  npm: 'npm',
  producthunt: 'Product Hunt',
  researchgate: 'ResearchGate',
  orcid: 'ORCID',
  bitbucket: 'Bitbucket'
};
/** A link's words, within the 200 characters `readme.own.links` keeps (an address can be longer). */
const short = (s: string) => [...s].slice(0, 200).join('');
const label = (kind: string) => LABELS[kind] ?? kind[0]!.toUpperCase() + kind.slice(1);

/**
 * A card's content as the page gives it, in the shape of `readme.own`: what the card follows until the person
 * edits it, and what "Edit for README" copies. Only links a README can carry are given (https and mailto).
 */
export function readmeFromPage<C extends ReadmeCard>(config: PortfolioConfig, card: C): ReadmeData[C] {
  const { profile, site } = config;
  const from: { [K in ReadmeCard]: () => ReadmeData[K] } = {
    header: () => ({ name: profile.name, headline: profile.headline }),
    bio: () => ({ bio: [...profile.bio] }),
    links: () => ({
      links: [
        ...(site.url
          ? [{ label: 'Portfolio', handle: short(site.url.replace(/^https:\/\//i, '')), href: site.url }]
          : []),
        ...profile.socials
          .filter((s) => /^(https:|mailto:)/i.test(s.href))
          .map((s) => ({ label: label(s.kind), handle: short(s.handle || s.href), href: s.href }))
      ]
    }),
    skills: () => {
      const s = section(config, 'skills');
      return {
        title: s.title,
        skills: list(s.content.items)
          .map((i) => str(i.name).trim())
          .filter(Boolean)
      };
    },
    stats: () => {
      const s = section(config, 'stats');
      return {
        title: s.title,
        items: list(s.content.items)
          .filter((i) => typeof i.number === 'number' && Number.isFinite(i.number) && words(i.label).trim())
          .slice(0, 8)
          .map((i) => ({
            label: words(i.label),
            number: i.number as number,
            ...(str(i.suffix) && { suffix: str(i.suffix) })
          }))
      };
    },
    experience: () => {
      const s = section(config, 'experience');
      return {
        title: s.title,
        items: list(s.content.items).flatMap((job) =>
          list(job.positions)
            .filter((p) => words(p.title).trim())
            .map((p) => ({
              title: words(p.title),
              company: words(job.company),
              where: str(p.where),
              start: str(p.start),
              end: str(p.end)
            }))
        )
      };
    },
    projects: () => {
      const s = section(config, 'projects');
      return {
        title: s.title,
        items: list(s.content.items)
          .filter((i) => words(i.title).trim())
          .map((i) => ({
            title: words(i.title),
            role: str(i.role),
            description: words(i.description),
            skills: Array.isArray(i.skills) ? i.skills.map(str).filter(Boolean) : [],
            ...(str(i.link) && { link: str(i.link) })
          }))
      };
    },
    education: () => {
      const s = section(config, 'education');
      return {
        title: s.title,
        items: list(s.content.items)
          .filter((i) => words(i.school).trim())
          .map((i) => ({ school: words(i.school), degree: words(i.degree), start: str(i.start), end: str(i.end) })),
        certifications: list(s.content.certifications)
          .filter((i) => words(i.title).trim())
          .map((i) => ({ title: words(i.title), by: str(i.by), date: str(i.date) }))
      };
    }
  };
  return from[card]();
}

/** What a card draws: the README's own copy when it has one, else the page's content. */
export function readmeData<C extends ReadmeCard>(config: PortfolioConfig, card: C): ReadmeData[C] {
  return (config.readme?.own?.[card] as ReadmeData[C] | undefined) ?? readmeFromPage(config, card);
}

/**
 * The config the cards draw: with `readme.look`, the README's own design in place of the site's look parts (the
 * site's part colours and theme choices do not mix in); without it, the config as it is.
 */
export function readmeLooked(config: PortfolioConfig): PortfolioConfig {
  const own = config.readme?.look;
  if (!own) return config;
  const look = { ...config.look };
  delete look.colors;
  delete look.themeOptions;
  return { ...config, look: { ...look, ...own } };
}
