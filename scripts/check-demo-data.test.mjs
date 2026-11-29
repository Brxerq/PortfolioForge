import { describe, expect, it } from 'vitest';
import { findHits, parseDenylist } from './check-demo-data.mjs';

describe('check-demo-data', () => {
  it('parses words and skips comments and blanks', () => {
    expect(parseDenylist('# note\n\nAcme Real\r\n  Foo  \n')).toEqual(['acme real', 'foo']);
  });

  it('finds words without regard to case, with line numbers', () => {
    const hits = findHits([{ path: 'a.ts', text: 'ok\nhello ACME Real co\n' }], ['acme real']);
    expect(hits).toEqual([{ path: 'a.ts', line: 2, word: 'acme real' }]);
  });

  it('skips base64 picture data but still checks the text around it', () => {
    const text = "a: 'data:image/webp;base64,QWxpcXFoxyzAcme+/=', b: 'acme'";
    expect(findHits([{ path: 'c.ts', text }], ['xyzacme'])).toEqual([]);
    expect(findHits([{ path: 'c.ts', text }], ['acme'])).toEqual([{ path: 'c.ts', line: 1, word: 'acme' }]);
  });

  it('allows the name only on the LICENSE copyright line', () => {
    const text = 'MIT License\n\nCopyright (c) 2026 Acme Real\nAcme Real again';
    expect(findHits([{ path: 'LICENSE', text }], ['acme real'])).toEqual([
      { path: 'LICENSE', line: 4, word: 'acme real' }
    ]);
    expect(findHits([{ path: 'README.md', text }], ['acme real'])).toHaveLength(2);
  });

  it('allows the repo address only on the issue form link lines', () => {
    const text = '  - name: Help\n    url: https://github.com/acmereal/x/discussions\n    about: acmereal';
    expect(findHits([{ path: '.github/ISSUE_TEMPLATE/config.yml', text }], ['acmereal'])).toEqual([
      { path: '.github/ISSUE_TEMPLATE/config.yml', line: 3, word: 'acmereal' }
    ]);
  });

  it('allows the repo address only on the footer credit constant line', () => {
    const text = "export const REPO_URL = 'https://github.com/acmereal/x';\nconst other = 'acmereal';";
    expect(findHits([{ path: 'packages/themes/src/credit.tsx', text }], ['acmereal'])).toEqual([
      { path: 'packages/themes/src/credit.tsx', line: 2, word: 'acmereal' }
    ]);
    expect(findHits([{ path: 'packages/themes/src/chrome.tsx', text }], ['acmereal'])).toHaveLength(2);
  });

  it('allows the profile and portfolio only on the README example link lines', () => {
    const text =
      'See [it][profile-example]\n[profile-example]: https://github.com/acmereal\n[live-example]: https://acmereal.dev\nby acmereal';
    for (const path of ['README.md', 'docs/i18n/README.zh-Hans.md'])
      expect(findHits([{ path, text }], ['acmereal'])).toEqual([{ path, line: 4, word: 'acmereal' }]);
    expect(findHits([{ path: 'docs/other.md', text }], ['acmereal'])).toHaveLength(3);
  });

  it('passes clean files', () => {
    expect(findHits([{ path: 'b.ts', text: 'Hassaan at example.com' }], ['foo'])).toEqual([]);
  });
});
