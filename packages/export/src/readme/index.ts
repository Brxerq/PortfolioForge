import {
  isHttps,
  isSafeHref,
  plain,
  RICH_TOKEN,
  type PortfolioConfig,
  type ReadmeCard,
  type SectionKind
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
import { readmeBlocks } from './blocks';

type Item = Record<string, unknown>;

/** The items of the first enabled section of a kind. Content is not typed here, so each item is checked. */
function section(config: PortfolioConfig, kind: SectionKind) {
  const s = config.sections.find((x) => x.enabled && x.kind === kind);
  const items = (s?.content as { items?: unknown } | undefined)?.items;
  const list = Array.isArray(items) ? items.filter((i): i is Item => !!i && typeof i === 'object') : [];
  return { title: s?.title?.trim(), list };
}

const str = (v: unknown) => (typeof v === 'string' ? v : '');
/** A text that takes marks (`MARKS`), without them: a card and a link label cannot draw them. */
const words = (v: unknown) => plain(str(v));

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
const label = (kind: string) => LABELS[kind] ?? kind[0]!.toUpperCase() + kind.slice(1);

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

const MODES: Mode[] = ['light', 'dark'];

export { readmeBlocks, type ReadmeBlock } from './blocks';

/**
 * One block of the README as it is drawn: its Markdown, its SVG files (a card), and its words for a preview.
 * `empty` is true for a card whose page content is off or empty: it is left out of the README.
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
export function readmeParts(config: PortfolioConfig): ReadmePart[] {
  const { profile, site } = config;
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

  const draw: Record<ReadmeCard, () => Omit<ReadmePart, 'block' | 'on'>> = {
    header: () => {
      const scene = heroScene(config);
      return cardPart(
        'header',
        clean(profile.headline) ? `${profile.name}: ${profile.headline}` : profile.name,
        (mode) => headerCard(config, mode, scene)
      );
    },
    bio: () => {
      const paras = profile.bio.map(bio).filter(Boolean);
      if (!paras.length) return none('bio');
      return {
        card: 'bio',
        empty: false,
        label: 'bio',
        files: [],
        markdown: paras.join('\n\n'),
        lines: profile.bio.map(said)
      };
    },
    links: () => {
      const links = [
        ...(siteUrl
          ? [
              {
                md: `- Portfolio: [${md(site.url!.replace(/^https:\/\//i, ''))}](${siteUrl})`,
                text: `Portfolio: ${site.url}`
              }
            ]
          : []),
        ...profile.socials.flatMap((s) => {
          const to = href(s.href);
          return to
            ? [
                {
                  md: `- ${md(label(s.kind))}: [${md(s.handle) || md(s.href)}](${to})`,
                  text: `${label(s.kind)}: ${s.handle || s.href}`
                }
              ]
            : [];
        })
      ];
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
      const skills = section(config, 'skills');
      const names = skills.list.map((i) => clean(str(i.name))).filter(Boolean);
      if (!names.length) return none('skills');
      const title = skills.title || 'Skills';
      return cardPart('skills', `${title}: ${names.join(', ')}`, (mode) => skillsCard(config, mode, title, names));
    },
    stats: () => {
      const stats = section(config, 'stats');
      const numbers = stats.list
        .filter((i) => typeof i.number === 'number' && Number.isFinite(i.number) && clean(words(i.label)))
        .slice(0, 8)
        .map((i) => ({ label: words(i.label), number: i.number as number, suffix: str(i.suffix) }));
      if (!numbers.length) return none('stats');
      const title = stats.title || 'In numbers';
      return cardPart(
        'stats',
        `${title}: ${numbers.map((n) => `${n.number}${n.suffix} ${n.label}`).join(', ')}`,
        (mode) => statsCard(config, mode, title, numbers)
      );
    },
    projects: () => {
      const projects = section(config, 'projects');
      const work = projects.list
        .filter((i) => clean(words(i.title)))
        .map((i) => ({
          title: words(i.title),
          role: str(i.role),
          description: words(i.description) || undefined,
          skills: Array.isArray(i.skills) ? i.skills.map(str) : [],
          link: href(str(i.link))
        }));
      if (!work.length) return none('projects');
      const title = projects.title || 'Projects';
      const links = work.flatMap((p) => (p.link ? [`- [${md(p.title)}](${p.link})`] : []));
      return cardPart(
        'projects',
        `${title}: ${work.map((p) => p.title).join(', ')}`,
        (mode) => projectsCard(config, mode, title, work),
        links.length ? `\n\n${links.join('\n')}` : ''
      );
    },
    experience: () => {
      const experience = section(config, 'experience');
      const roles = experience.list.flatMap((job) =>
        (Array.isArray(job.positions) ? job.positions : [])
          .filter((p): p is Item => !!p && typeof p === 'object' && !!clean(words((p as Item).title)))
          .map((p) => ({
            title: words(p.title),
            company: words(job.company),
            where: str(p.where),
            // A role with no end date is the one the person has now.
            period: [str(p.start), str(p.end) || 'Present'].filter(Boolean).join(' – ')
          }))
      );
      if (!roles.length) return none('experience');
      const title = experience.title || 'Experience';
      return cardPart('experience', `${title}: ${roles.map((r) => `${r.title}, ${r.company}`).join('; ')}`, (mode) =>
        experienceCard(config, mode, title, roles)
      );
    },
    education: () => {
      const education = section(config, 'education');
      const s = config.sections.find((x) => x.enabled && x.kind === 'education');
      const certs = (s?.content as { certifications?: unknown } | undefined)?.certifications;
      const schools = education.list
        .filter((i) => clean(words(i.school)))
        .map((i) => ({
          school: words(i.school),
          degree: words(i.degree),
          period: [str(i.start), str(i.end)].filter((t) => clean(t)).join(' – ')
        }));
      const certificates = (Array.isArray(certs) ? certs : [])
        .filter((i): i is Item => !!i && typeof i === 'object' && !!clean(words((i as Item).title)))
        .map((i) => ({ title: words(i.title), by: str(i.by), date: str(i.date) }));
      if (!schools.length && !certificates.length) return none('education');
      const title = education.title || 'Education';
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
 * a light and a dark file in the picked theme's look. The header card carries the hero's scene when it has one.
 * The blocks follow `readme` (order, on or off, the person's own text); a card is left out when its section is
 * off or empty. No network, no build: the same config gives the same files.
 */
export function profileReadme(config: PortfolioConfig): ExportFile[] {
  const parts = readmeParts(config).filter((p) => p.on && !p.empty);
  // The headline is in the header card and its alt text, so it is not written twice.
  const blocks = [`# ${md(config.profile.name)}`, ...parts.map((p) => p.markdown)];
  return [{ path: 'README.md', content: blocks.filter(Boolean).join('\n\n') + '\n' }, ...parts.flatMap((p) => p.files)];
}
