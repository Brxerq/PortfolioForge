import {
  isHttps,
  isSafeHref,
  plain,
  RICH_TOKEN,
  type GameId,
  type PortfolioConfig,
  type ReadmeCard
} from '@portfolioforge/schema';
import type { ExportFile } from '../types';
import { SCENE_WEATHER } from '@portfolioforge/engine/scene-weather';
import {
  clean,
  educationCard,
  experienceCard,
  headerCard,
  projectsCard,
  skillsCard,
  statsCard,
  xml,
  type CardScene,
  type Mode
} from './cards';
import { README_SCENES } from './scenes';
import { firstGame } from './games';
import { readmeBlocks, readmeData, readmeLooked } from './blocks';

const str = (v: unknown) => (typeof v === 'string' ? v : '');

/** A text with marks as a reader sees it: the words alone, a link as its words. */
const said = (s: string) => plain(s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '$1'));

/** Breaks a GitHub auto link without changing the text a reader sees. */
const JOIN = '\u2060';

/**
 * Plain config text for Markdown: one line, every Markdown character escaped, no HTML. GitHub links bare
 * addresses, `@handle` and `#123` by itself, after escapes are read, so a word joiner goes inside each one:
 * the site shows them as plain text, and so does the README.
 */
export function md(s: string, trim = true): string {
  return clean(s, trim)
    .replace(/[\\`*_{}[\]()#+\-!|~]/g, '\\$&')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/^(\d+)\./, '$1\\.')
    .replace(/:\/\//g, `:${JOIN}//`)
    .replace(/(www)\./gi, `$1${JOIN}.`)
    .replace(/@/g, `@${JOIN}`)
    .replace(/#(?=\d)/g, `#${JOIN}`);
}

/** Only links a README should carry. Characters that could end the link or the Markdown early are %-encoded. */
function href(url: string): string | undefined {
  if (!(isHttps(url) || /^mailto:/i.test(url)) || !isSafeHref(url)) return undefined;
  return url.replace(/[()<>\\[\]"'\s]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0'));
}

/**
 * A bio paragraph in the site's grammar (hero/rich.tsx): **bold**, *italic*, [link](https://...). The rest is text.
 * GitHub has no accent colour, so ==words== are the words alone, also inside bold or italic.
 */
function bio(text: string): string {
  let out = '';
  let at = 0;
  for (const m of text.matchAll(RICH_TOKEN)) {
    out += md(text.slice(at, m.index), false);
    const link = m[4] ? href(m[4]) : undefined;
    if (m[1]) out += `**${md(plain(m[1]))}**`;
    else if (m[2]) out += `*${md(plain(m[2]))}*`;
    else if (m[5]) out += md(plain(m[5]), false);
    else out += link ? `[${md(m[3]!)}](${link})` : md(m[3]!, false);
    at = m.index + m[0].length;
  }
  return (out + md(text.slice(at), false)).trim();
}

/**
 * The hero's scene, when it is a built-in one. An uploaded picture is left out: it is a WebP file, GitHub is not
 * known to show a WebP inside an SVG, and nothing here can turn it into a JPEG.
 */
function heroScene(config: PortfolioConfig): CardScene | undefined {
  const hero = config.sections.find((s) => s.enabled && s.kind === 'hero');
  const id = str((hero?.content as { scene?: { asset?: unknown } } | undefined)?.scene?.asset).replace(/^builtin:/, '');
  if (!Object.hasOwn(README_SCENES, id)) return undefined;
  return { jpeg: README_SCENES[id]!, weather: Object.hasOwn(SCENE_WEATHER, id) ? SCENE_WEATHER[id] : undefined };
}

/** The game the hero opens with, when it has one and no scene: the site shows a scene in place of the games. */
function heroGame(config: PortfolioConfig) {
  const hero = config.sections.find((s) => s.enabled && s.kind === 'hero');
  const content = hero?.content as { scene?: unknown; game?: GameId; games?: GameId[] } | undefined;
  return content && !content.scene ? firstGame(content) : undefined;
}

const MODES: Mode[] = ['light', 'dark'];

export { readmeBlocks, readmeData, readmeFromPage, readmeLooked, type ReadmeBlock, type ReadmeData } from './blocks';

/**
 * One block of the README as it is drawn: its Markdown, its SVG files (a card), and its words for a preview.
 * `empty` is true for a card with nothing to show (its page section off or empty, and no own copy with
 * content): it is left out of the README.
 */
export type ReadmePart = {
  block: number;
  card?: ReadmeCard;
  on: boolean;
  empty: boolean;
  markdown: string;
  files: ExportFile[];
  /** A card's accessible name, or a text block's title. */
  label: string;
  /** Plain words of a block with no picture (bio, links, own text), for a preview. */
  lines: string[];
};

/** Every block of the README with what it draws, in order; blocks that are off are kept, drawn, but marked. */
export function readmeParts(page: PortfolioConfig): ReadmePart[] {
  const config = readmeLooked(page);
  const { site } = config;
  const siteUrl = site.url ? href(site.url) : undefined;

  // GitHub gives the dark file to a visitor whose GitHub theme is dark. This is HTML, so the alt text is escaped
  // as HTML, and the block has no blank line: one would end it.
  const image = (name: string, alt: string) =>
    `<picture><source media="(prefers-color-scheme: dark)" srcset="cards/${name}-dark.svg">` +
    `<img src="cards/${name}-light.svg" alt="${xml([...alt].slice(0, 300).join(''))}"></picture>`;
  const cardPart = (name: ReadmeCard, alt: string, draw: (mode: Mode) => string, after = '') => ({
    card: name,
    empty: false,
    label: alt,
    lines: [],
    files: MODES.map((mode) => ({ path: `cards/${name}-${mode}.svg`, content: draw(mode) })),
    markdown:
      (name === 'header' && siteUrl ? `<a href="${xml(siteUrl)}">${image(name, alt)}</a>` : image(name, alt)) + after
  });
  const none = (card: ReadmeCard) => ({ card, empty: true, label: card, lines: [], files: [], markdown: '' });
  const words = (v: string) => clean(plain(v));

  const draw: Record<ReadmeCard, () => Omit<ReadmePart, 'block' | 'on'>> = {
    header: () => {
      const { name, headline } = readmeData(config, 'header');
      const scene = heroScene(config);
      const shown = { ...config, profile: { ...config.profile, name, headline } };
      return cardPart('header', clean(headline) ? `${name}: ${headline}` : name, (mode) =>
        headerCard(shown, mode, scene, heroGame(config))
      );
    },
    bio: () => {
      const text = readmeData(config, 'bio').bio;
      const paras = text.map(bio).filter(Boolean);
      if (!paras.length) return none('bio');
      return {
        card: 'bio',
        empty: false,
        label: 'bio',
        files: [],
        markdown: paras.join('\n\n'),
        lines: text.map(said).filter((p) => clean(p))
      };
    },
    links: () => {
      const links = readmeData(config, 'links').links.flatMap((l) => {
        const to = href(l.href);
        const name = clean(l.handle) || l.href;
        return to && clean(l.label)
          ? [{ md: `- ${md(l.label)}: [${md(name)}](${to})`, text: `${clean(l.label)}: ${name}` }]
          : [];
      });
      if (!links.length) return none('links');
      return {
        card: 'links',
        empty: false,
        label: 'links',
        files: [],
        markdown: links.map((l) => l.md).join('\n'),
        lines: links.map((l) => l.text)
      };
    },
    skills: () => {
      const data = readmeData(config, 'skills');
      const names = data.skills.map((n) => clean(n)).filter(Boolean);
      if (!names.length) return none('skills');
      const title = clean(data.title) || 'Skills';
      return cardPart('skills', `${title}: ${names.join(', ')}`, (mode) => skillsCard(config, mode, title, names));
    },
    stats: () => {
      const data = readmeData(config, 'stats');
      const numbers = data.items
        .filter((i) => Number.isFinite(i.number) && words(i.label))
        .slice(0, 8)
        .map((i) => ({ label: words(i.label), number: i.number, suffix: str(i.suffix) }));
      if (!numbers.length) return none('stats');
      const title = clean(data.title) || 'In numbers';
      return cardPart(
        'stats',
        `${title}: ${numbers.map((n) => `${n.number}${n.suffix} ${n.label}`).join(', ')}`,
        (mode) => statsCard(config, mode, title, numbers)
      );
    },
    projects: () => {
      const data = readmeData(config, 'projects');
      const work = data.items
        .filter((i) => words(i.title))
        .map((i) => ({
          title: words(i.title),
          role: i.role,
          description: words(i.description) || undefined,
          skills: i.skills,
          link: i.link ? href(i.link) : undefined
        }));
      if (!work.length) return none('projects');
      const title = clean(data.title) || 'Projects';
      const links = work.flatMap((p) => (p.link ? [`- [${md(p.title)}](${p.link})`] : []));
      return cardPart(
        'projects',
        `${title}: ${work.map((p) => p.title).join(', ')}`,
        (mode) => projectsCard(config, mode, title, work),
        links.length ? `\n\n${links.join('\n')}` : ''
      );
    },
    experience: () => {
      const data = readmeData(config, 'experience');
      const roles = data.items
        .filter((r) => words(r.title))
        .map((r) => ({
          title: words(r.title),
          company: words(r.company),
          where: r.where,
          // A role with no end date is the one the person has now.
          period: clean(r.start) ? `${clean(r.start)} – ${clean(r.end) || 'Present'}` : clean(r.end)
        }));
      if (!roles.length) return none('experience');
      const title = clean(data.title) || 'Experience';
      return cardPart(
        'experience',
        `${title}: ${roles.map((r) => (r.company ? `${r.title}, ${r.company}` : r.title)).join('; ')}`,
        (mode) => experienceCard(config, mode, title, roles)
      );
    },
    education: () => {
      const data = readmeData(config, 'education');
      const schools = data.items
        .filter((i) => words(i.school))
        .map((i) => ({
          school: words(i.school),
          degree: words(i.degree),
          period: [i.start, i.end].filter((t) => clean(t)).join(' – ')
        }));
      const certificates = data.certifications
        .filter((i) => words(i.title))
        .map((i) => ({ title: words(i.title), by: i.by, date: i.date }));
      if (!schools.length && !certificates.length) return none('education');
      const title = clean(data.title) || 'Education';
      return cardPart(
        'education',
        `${title}: ${[...schools.map((e) => [e.school, e.degree].filter(Boolean).join(', ')), ...certificates.map((c) => c.title)].join('; ')}`,
        (mode) => educationCard(config, mode, title, schools, certificates)
      );
    }
  };

  return readmeBlocks(config).map((b, block) => {
    if (b.type === 'card') return { block, on: b.on, ...draw[b.card]() };
    const title = clean(b.title ?? '');
    const paras = b.body.map(bio).filter(Boolean);
    return {
      block,
      on: b.on,
      empty: !title && !paras.length,
      label: title,
      files: [],
      lines: b.body.map(said).filter((p) => clean(p)),
      markdown: [title ? `## ${md(title)}` : '', ...paras].filter(Boolean).join('\n\n')
    };
  });
}

/**
 * The files of a GitHub profile README for this config: `README.md` first, then the SVG cards it shows, each as
 * a light and a dark file in the picked theme's look. The header card carries the hero's scene or a clip of its game.
 * The blocks follow `readme` (order, on or off, the person's own text); a card is left out when its section is
 * off or empty. No network, no build: the same config gives the same files.
 */
export function profileReadme(config: PortfolioConfig): ExportFile[] {
  const all = readmeParts(config);
  const own = config.readme?.markdown;
  // The person's own README.md: written as it is, with every card file it names, on or off in the blocks.
  if (own !== undefined) {
    const used = all.filter((p) => p.card && !p.empty && own.includes(`cards/${p.card}-`));
    return [{ path: 'README.md', content: own.trimEnd() + '\n' }, ...used.flatMap((p) => p.files)];
  }
  const parts = all.filter((p) => p.on && !p.empty);
  // The headline is in the header card and its alt text, so it is not written twice.
  // The header card shows the name, so the `# name` line is only there when the person asks for it.
  const name = config.readme?.name === true ? `# ${md(readmeData(config, 'header').name)}` : '';
  const blocks = [name, ...parts.map((p) => p.markdown)];
  return [{ path: 'README.md', content: blocks.filter(Boolean).join('\n\n') + '\n' }, ...parts.flatMap((p) => p.files)];
}
