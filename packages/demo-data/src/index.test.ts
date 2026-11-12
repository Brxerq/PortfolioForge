import { describe, expect, it } from 'vitest';
import { demoProfile } from './index';

describe('demo profile', () => {
  it('uses the first name only', () => {
    expect(demoProfile.name).toBe('Hassaan');
  });

  it('points every address at example domains', () => {
    expect(demoProfile.email.endsWith('@example.com')).toBe(true);
    for (const s of demoProfile.socials) {
      if (s.href.startsWith('mailto:')) expect(s.href).toBe('mailto:hassaan@example.com');
      else expect(['example.com', 'github.com']).toContain(new URL(s.href).hostname);
      expect(s.href).toMatch(/example/);
    }
  });
});
