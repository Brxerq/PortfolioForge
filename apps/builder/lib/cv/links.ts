import { Profile, type SocialKind } from '@portfolioforge/schema';

// The person's links a CV gives, found in its text on this computer. Read here and not by the AI, so no link on the
// page can be one the AI made up.

type Social = Profile['socials'][number];

/** Hosts with their own social kind. Any other link written with https:// is a website. */
const HOSTS: [RegExp, SocialKind][] = [
  [/^github\.com$/, 'github'],
  [/^gitlab\.com$/, 'gitlab'],
  [/^linkedin\.com$/, 'linkedin'],
  [/^(x|twitter)\.com$/, 'x'],
  [/^bsky\.app$/, 'bluesky'],
  [/^instagram\.com$/, 'instagram'],
  [/^(youtube\.com|youtu\.be)$/, 'youtube'],
  [/^dribbble\.com$/, 'dribbble'],
  [/^behance\.net$/, 'behance'],
  [/^codepen\.io$/, 'codepen'],
  [/^stackoverflow\.com$/, 'stackoverflow'],
  [/^medium\.com$/, 'medium'],
  [/^dev\.to$/, 'devto'],
  [/^huggingface\.co$/, 'huggingface'],
  [/^kaggle\.com$/, 'kaggle'],
  [/^npmjs\.com$/, 'npm'],
  [/^bitbucket\.org$/, 'bitbucket'],
  [/^orcid\.org$/, 'orcid'],
  [/^researchgate\.net$/, 'researchgate'],
  [/^facebook\.com$/, 'facebook'],
  [/^threads\.(net|com)$/, 'threads'],
  [/^tiktok\.com$/, 'tiktok'],
  [/^twitch\.tv$/, 'twitch'],
  [/^t\.me$/, 'telegram'],
  [/^wa\.me$/, 'whatsapp'],
  [/^reddit\.com$/, 'reddit'],
  [/^pinterest\.com$/, 'pinterest'],
  [/^soundcloud\.com$/, 'soundcloud'],
  [/^vimeo\.com$/, 'vimeo'],
  [/^figma\.com$/, 'figma'],
  [/^hashnode\.com$/, 'hashnode'],
  [/^producthunt\.com$/, 'producthunt'],
  [/^patreon\.com$/, 'patreon'],
  [/^(calendly\.com|cal\.com)$/, 'calendar']
];
/** Kinds whose person page has a fixed first part: linkedin.com/in/<name>, reddit.com/user/<name>. */
const UNDER: Partial<Record<SocialKind, RegExp>> = { linkedin: /^in$/, reddit: /^(u|user)$/ };
/** One-part pages that are a video or a site page, not a person: youtube.com/watch, vimeo.com/123, github.com/sponsors. */
const NOT_A_PERSON: Partial<Record<SocialKind, RegExp>> = {
  youtube: /^(watch|playlist|shorts|embed|live|results|feed)$/i,
  vimeo: /^\d+$/,
  github: /^(sponsors|features|topics|marketplace|explore|about|pricing|settings|orgs)$/i
};

// Each starts only where a word starts: from inside a long run of letters it would try again at every letter.
const EMAIL = /(?<![\w.+-])[\w.+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+/gi;
// A link with or without its scheme. Without one, only a known host counts: "Node.js" is not a link.
const URL_LIKE = /(?<![\w.-])(https?:\/\/)?((?:[a-z0-9-]+\.)+[a-z]{2,})(\/[^\s<>"'()[\],;]*)?/gi;

// A phone number the CV labels ("Phone: +1 555 0100"), or one written with its country code.
const PHONE =
  /(?:\b(?:phone|telephone|tel|mobile|cell)\.?\s*:\s*(\+?\(?\d[\d ().-]{5,18}\d))|(?<![\w+])(\+\d[\d ().-]{6,18}\d)/i;

const HEAD_LINES = 15;

// A whole part of a contact line that is one address: an optional https://, a host, a path. Not a file name.
const ALONE = /^(https:\/\/)?((?:[a-z0-9-]+\.)+(?!(?:js|ts|py|md|pdf)$)[a-z]{2,})(\/[^\s<>"'()[\],;]*)?$/i;

// The person's own site is taken only where the CV labels it, as in "Website: https://example.com".
const SITE_LABEL = /\b(website|portfolio|homepage|home page|site|web|blog)\s*:\s*$/i;

/**
 * The person's own links in a CV's text: the first email, the first phone number in its top lines, each different profile page of a known kind
 * (github.com/example, linkedin.com/in/example; not a repo, a company or a post), each site the CV labels
 * as theirs, and an address alone on a contact line, in the order the CV has them. Two of one kind are both kept, so `applyCv` can see the CV does not
 * say which one is the person's. An http:// link is left out: changing it to https would make up an address.
 * Each one fits the profile.
 */
export function cvLinks(text: string): Social[] {
  const out: Social[] = [];
  // One site written two ways is one link: case, http or https, `www.` and a trailing slash do not count.
  const site = (href: string) =>
    href
      .toLowerCase()
      .replace(/^https?:\/\/(www\.)?/, '')
      .replace(/\/+$/, '');
  const same = (a: Social, b: Social) => a.kind === b.kind && (a.kind === 'email' || site(a.href) === site(b.href));
  const add = (s: Social) => {
    if (!out.some((o) => same(o, s)) && Profile.shape.socials.element.safeParse(s).success) out.push(s);
  };
  for (const [email] of text.matchAll(EMAIL)) add({ kind: 'email', handle: email, href: `mailto:${email}` });
  // Only at the top, where a CV has the person's own: further down a number can be a reference's.
  const phone = PHONE.exec(text.split('\n', HEAD_LINES).join('\n'));
  const number = (phone?.[1] ?? phone?.[2])?.trim();
  if (number) add({ kind: 'phone', handle: number, href: `tel:${number.replace(/[^\d+]/g, '')}` });
  // On a contact line (a top line with an email or a phone number), an address alone between separators, as in
  // "Email: a@example.com | example.com", is the person's own site. "Node.js Developer" is not alone, so it is not.
  for (const line of text.split('\n', HEAD_LINES)) {
    if (!new RegExp(EMAIL.source, 'i').test(line) && !PHONE.test(line)) continue;
    for (const part of line.split(/\s*[|·•,;\t]\s*|\s{2,}/)) {
      const m = ALONE.exec(part.trim());
      const host = m?.[2]?.toLowerCase();
      if (!m || !host || HOSTS.some(([re]) => re.test(host.replace(/^www\./, '')))) continue;
      const path = (m[3] ?? '').replace(/\/+$/, '');
      // shortcut: a bare address is taken as https; a site that only has http then needs its link fixed by hand.
      add({ kind: 'website', handle: `${host}${path}`.slice(0, 120), href: `https://${host}${path}` });
    }
  }
  // `fileText` lists "Words: link" under "Links in the file". Words that show a profile page (a PDF spaces them out:
  // "linkedin . com / in / name") only show that link, so the page they show is not a second link.
  const shown = new Set<string>();
  const list = text.lastIndexOf('Links in the file:');
  if (list >= 0)
    for (const [, words] of text.slice(list).matchAll(/^(.+?):[ \t]+https:\/\/\S+$/gm))
      shown.add(site(words!.replace(/\s+/g, '')));
  const rest = text.replace(EMAIL, ' ');
  for (const m of rest.matchAll(URL_LIKE)) {
    const scheme = m[1]?.toLowerCase();
    if (scheme === 'http://') continue;
    const host = m[2]!.toLowerCase();
    const path = (m[3] ?? '').replace(/[.:!?]+$/, '').replace(/\/+$/, '');
    const href = `https://${host}${path}`;
    const kind = HOSTS.find(([re]) => re.test(host.replace(/^www\./, '')))?.[1];
    if (kind) {
      const parts = path.split(/[?#]/)[0]!.split('/').filter(Boolean);
      // A person's page has one part after the host; LinkedIn's is /in/<name>, Reddit's /user/<name>.
      const under = UNDER[kind];
      const handle = under
        ? parts.length === 2 && under.test(parts[0]!)
          ? parts[1]
          : undefined
        : parts.length === 1 && !NOT_A_PERSON[kind]?.test(parts[0]!) && host.replace(/^www\./, '') !== 'youtu.be'
          ? parts[0]
          : undefined;
      // Words like "linkedin.com/in/name" followed by the https address the PDF links them to: the address is the
      // real link, the words only show it, so they are not a second link. The same page twice stays one link anyway.
      const next = /^\s*(https:\/\/(?:www\.)?([a-z0-9.-]+)[^\s<>"'()[\],;|]*)/i.exec(rest.slice(m.index + m[0].length));
      const linkedTo =
        !scheme && next && site(next[1]!) !== site(href) && HOSTS.find(([re]) => re.test(next[2]!.toLowerCase()))?.[1];
      if (handle && linkedTo !== kind && (scheme || !shown.has(site(href))))
        add({ kind, handle: handle.slice(0, 120), href });
      continue;
    }
    // Without a scheme only a known host is a link: "Node.js" is not one.
    if (!scheme) continue;
    // A page like https://example.social/@name on a host of its own is a Mastodon profile.
    const fedi = /^\/(@[\w.-]+)$/.exec(path)?.[1];
    if (fedi) {
      add({ kind: 'mastodon', handle: `${fedi}@${host}`.slice(0, 120), href });
      continue;
    }
    const line = rest.slice(rest.lastIndexOf('\n', m.index) + 1, m.index);
    if (SITE_LABEL.test(line)) add({ kind: 'website', handle: `${host}${path}`.slice(0, 120), href });
  }
  return out;
}
