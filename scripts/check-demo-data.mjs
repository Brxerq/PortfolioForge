// Fails if a word from the maintainer's local deny-list appears in any file git tracks or would track.
// The list lives in .private-denylist.txt (gitignored, never committed). See CONTRIBUTING.md.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const DENYLIST_FILE = '.private-denylist.txt';

/** One word or phrase per line; blank lines and `#` comments are skipped. Matching ignores case. @param {string} text */
export function parseDenylist(text) {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))
    .map((line) => line.toLowerCase());
}

/** @param {{ path: string, text: string }[]} files @param {string[]} words */
export function findHits(files, words) {
  /** @type {{ path: string, line: number, word: string }[]} */
  const hits = [];
  for (const { path, text } of files) {
    // Base64 picture data is random letters, so a short word matches by chance; the text around it is still checked.
    const lines = text
      .toLowerCase()
      .replace(/data:[a-z0-9.+/-]+;base64,[a-z0-9+/=]+/g, 'data:')
      .split(/\r?\n/);
    lines.forEach((line, i) => {
      // The maintainer's own name is meant to be in the LICENSE copyright line, and the repo's address in the
      // issue form's links; only there.
      if (path === 'LICENSE' && line.startsWith('copyright (c) ')) return;
      if (path === '.github/ISSUE_TEMPLATE/config.yml' && line.trim().startsWith('url: https://github.com/')) return;
      // The footer credit's link to the repo (site.credit): only its one constant line.
      if (path === 'packages/themes/src/credit.tsx' && line.startsWith("export const repo_url = 'https://github.com/"))
        return;
      // The maintainer's own GitHub profile and portfolio, shown as real examples in the README and its
      // translations; only on those link definition lines.
      if (
        /^(readme\.md|docs\/i18n\/readme\.[a-z-]+\.md)$/i.test(path) &&
        /^\[(profile-example|live-example)\]: https:\/\//.test(line)
      )
        return;
      for (const word of words) if (line.includes(word)) hits.push({ path, line: i + 1, word });
    });
  }
  return hits;
}

function main() {
  const root = resolve(fileURLToPath(import.meta.url), '../..');
  const listPath = resolve(root, DENYLIST_FILE);
  if (!existsSync(listPath)) {
    console.log(`check-demo-data: no ${DENYLIST_FILE}, skipped.`);
    return;
  }
  const words = parseDenylist(readFileSync(listPath, 'utf8'));
  const paths = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], {
    cwd: root,
    encoding: 'utf8'
  })
    .split('\0')
    .filter((p) => p && existsSync(resolve(root, p)));
  const files = paths.map((path) => ({ path, text: readFileSync(resolve(root, path), 'utf8') }));
  const hits = findHits(files, words);
  if (!hits.length) {
    console.log(`check-demo-data: ${files.length} files clean.`);
    return;
  }
  // Print only where, never the word itself, so CI logs do not leak the list.
  for (const h of hits) console.error(`${h.path}:${h.line}: matches deny-list entry #${words.indexOf(h.word) + 1}`);
  console.error(`check-demo-data: ${hits.length} hit(s).`);
  process.exitCode = 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
