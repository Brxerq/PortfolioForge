import { Profile, type SocialKind } from '@portfolioforge/schema';

// The links a CV gives, found in its text on this computer. Read here and not by the AI, so no link on the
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
  [/^researchgate\.net$/, 'researchgate']
];

const EMAIL = /[\w.+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+/gi;
// A link with or without its scheme. Without one, only a known host counts: "Node.js" is not a link.
const URL_LIKE = /\b(https?:\/\/)?((?:[a-z0-9-]+\.)+[a-z]{2,})(\/[^\s<>"'()[\],;]*)?/gi;

/**
 * The person's own links in a CV's text: the first email and the first link of each kind (so a project or
 * employer address further down is not taken for the person's site), each one the profile accepts.
 */
export function cvLinks(text: string): Social[] {
  const out = new Map<string, Social>();
  const add = (s: Social) => {
    if (!out.has(s.kind) && Profile.shape.socials.element.safeParse(s).success) out.set(s.kind, s);
  };
  for (const [email] of text.matchAll(EMAIL)) add({ kind: 'email', handle: email, href: `mailto:${email}` });
  for (const m of text.replace(EMAIL, ' ').matchAll(URL_LIKE)) {
    const host = m[2]!.toLowerCase();
    const path = (m[3] ?? '').replace(/[.:!?]+$/, '').replace(/\/+$/, '');
    const kind = HOSTS.find(([re]) => re.test(host.replace(/^www\./, '')))?.[1];
    if (!kind && !m[1]) continue;
    // The profile takes https links only; a CV that wrote http:// gets the same address over https.
    const href = `https://${host}${path}`;
    const handle = kind ? (path.split('/').filter((p) => p && p !== 'in')[0] ?? host) : `${host}${path}`;
    add({ kind: kind ?? 'website', handle: handle.slice(0, 120), href });
  }
  return [...out.values()];
}
