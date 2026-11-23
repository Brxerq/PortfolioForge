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

  it('passes clean files', () => {
    expect(findHits([{ path: 'b.ts', text: 'Hassaan at example.com' }], ['foo'])).toEqual([]);
  });
});
