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

  it('passes clean files', () => {
    expect(findHits([{ path: 'b.ts', text: 'Hassaan at example.com' }], ['foo'])).toEqual([]);
  });
});
