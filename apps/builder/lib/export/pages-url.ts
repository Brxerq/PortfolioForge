// The GitHub Pages address rules, shared by the Publish route and the Export dialog (no Node imports here).

/** A repo name GitHub takes: letters, numbers, `.`, `-` and `_`, 100 at most, not `.` or `..`, not `*.git`. */
export const repoName = (name: unknown): name is string =>
  typeof name === 'string' && /^[A-Za-z0-9._-]{1,100}$/.test(name) && !/^\.\.?$/.test(name) && !/\.git$/i.test(name);

/** The address GitHub Pages gives a repo: the root for `<login>.github.io`, else `/<repo>/` under it. */
export function pagesUrl(login: string, repo: string): string {
  const host = `${login.toLowerCase()}.github.io`;
  return repo.toLowerCase() === host ? `https://${host}/` : `https://${host}/${repo}/`;
}

/** Two addresses that name the same page, whatever their trailing slash. */
export const sameUrl = (a: string | undefined, b: string) => {
  try {
    return !!a && new URL(a).href.replace(/\/+$/, '') === new URL(b).href.replace(/\/+$/, '');
  } catch {
    return false;
  }
};

/** The repo name a GitHub Pages site address points at, or `fallback` for any other address. */
export function repoFromUrl(url: string | undefined, fallback = 'portfolio'): string {
  try {
    const u = new URL(url ?? '');
    if (!u.hostname.endsWith('.github.io')) return fallback;
    const first = u.pathname.split('/').filter(Boolean)[0];
    const name = first ?? u.hostname;
    return repoName(name) ? name : fallback;
  } catch {
    return fallback;
  }
}
