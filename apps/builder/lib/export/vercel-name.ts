// The Vercel project name and address rules, shared by the Vercel route and the Export dialog (no Node imports).

/** A name Vercel takes for a project: lowercase letters, numbers, `.`, `_` and `-`, 100 at most, no `---`. */
export const projectName = (name: unknown): name is string =>
  typeof name === 'string' &&
  /^[a-z0-9._-]{1,100}$/.test(name) &&
  !/^\.\.?$/.test(name) &&
  !name.includes('---') &&
  !/^prj_/.test(name);

/** The site address an own domain gives: a root address that is not a GitHub Pages or Vercel one, else null. */
export function ownDomain(url: string | undefined): string | null {
  try {
    const u = new URL(url ?? '');
    if (u.protocol !== 'https:' || u.pathname.replace(/\/+$/, '') !== '') return null;
    return /\.(github\.io|vercel\.app)$/.test(u.hostname) ? null : u.href;
  } catch {
    return null;
  }
}
