import { isHttps, isSafeHref, plain, RICH_TOKEN, type PortfolioConfig, type SectionKind } from '@portfolioforge/schema';
import type { ExportFile } from '../types';
import { SCENE_WEATHER } from '@portfolioforge/engine/scene-weather';
import { clean, headerCard, projectsCard, skillsCard, statsCard, xml, type CardScene, type Mode } from './cards';
import { README_SCENES } from './scenes';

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

/**
 * The files of a GitHub profile README for this config: `README.md` first, then the SVG cards it shows, each as
 * a light and a dark file in the picked theme's look. The header card carries the hero's scene when it has one.
 * A card is left out when its section is off or empty. No network, no build: the same config gives the same files.
 */
export function profileReadme(config: PortfolioConfig): ExportFile[] {
  const { profile, site } = config;
  const cards: ExportFile[] = [];
  const shown: { name: string; alt: string }[] = [];
  const add = (name: string, alt: string, draw: (mode: Mode) => string) => {
    for (const mode of MODES) cards.push({ path: `cards/${name}-${mode}.svg`, content: draw(mode) });
    shown.push({ name, alt });
  };

  const scene = heroScene(config);
  add('header', clean(profile.headline) ? `${profile.name}: ${profile.headline}` : profile.name, (mode) =>
    headerCard(config, mode, scene)
  );

  const skills = section(config, 'skills');
  const names = skills.list.map((i) => clean(str(i.name))).filter(Boolean);
  if (names.length) {
    const title = skills.title || 'Skills';
    add('skills', `${title}: ${names.join(', ')}`, (mode) => skillsCard(config, mode, title, names));
  }

  const stats = section(config, 'stats');
  const numbers = stats.list
    .filter((i) => typeof i.number === 'number' && Number.isFinite(i.number) && clean(words(i.label)))
    .slice(0, 8)
    .map((i) => ({ label: words(i.label), number: i.number as number, suffix: str(i.suffix) }));
  if (numbers.length) {
    const title = stats.title || 'In numbers';
    add('stats', `${title}: ${numbers.map((n) => `${n.number}${n.suffix} ${n.label}`).join(', ')}`, (mode) =>
      statsCard(config, mode, title, numbers)
    );
  }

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
  if (work.length) {
    const title = projects.title || 'Projects';
    add('projects', `${title}: ${work.map((p) => p.title).join(', ')}`, (mode) =>
      projectsCard(config, mode, title, work)
    );
  }

  // GitHub gives the dark file to a visitor whose GitHub theme is dark. This is HTML, so the alt text is escaped
  // as HTML, and the block has no blank line: one would end it.
  const image = ({ name, alt }: (typeof shown)[number]) =>
    `<picture><source media="(prefers-color-scheme: dark)" srcset="cards/${name}-dark.svg">` +
    `<img src="cards/${name}-light.svg" alt="${xml([...alt].slice(0, 300).join(''))}"></picture>`;
  const siteUrl = site.url ? href(site.url) : undefined;
  const links = [
    ...(siteUrl ? [`- Portfolio: [${md(site.url!.replace(/^https:\/\//i, ''))}](${siteUrl})`] : []),
    ...profile.socials.flatMap((s) => {
      const to = href(s.href);
      return to ? [`- ${md(label(s.kind))}: [${md(s.handle) || md(s.href)}](${to})`] : [];
    })
  ];
  const projectLinks = work.flatMap((p) => (p.link ? [`- [${md(p.title)}](${p.link})`] : []));

  const blocks = [
    // The headline is in the header card and its alt text, so it is not written twice.
    `# ${md(profile.name)}`,
    siteUrl ? `<a href="${xml(siteUrl)}">${image(shown[0]!)}</a>` : image(shown[0]!),
    ...profile.bio.map(bio),
    links.join('\n'),
    ...shown
      .slice(1)
      .map((card) =>
        card.name === 'projects' && projectLinks.length ? `${image(card)}\n\n${projectLinks.join('\n')}` : image(card)
      )
  ];
  return [{ path: 'README.md', content: blocks.filter(Boolean).join('\n\n') + '\n' }, ...cards];
}
