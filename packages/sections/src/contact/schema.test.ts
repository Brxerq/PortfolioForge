import { describe, expect, it } from 'vitest';
import { contactDefaults, contactSchema } from './schema';

describe('contact form action', () => {
  it('is optional and takes https only', () => {
    expect(contactSchema.safeParse(contactDefaults).success).toBe(true);
    expect(contactSchema.safeParse({ showForm: true, form: { action: 'https://example.com/send' } }).success).toBe(
      true
    );
    for (const action of ['http://example.com/send', 'https:example.com', 'javascript:alert(1)', '/send', '']) {
      expect(contactSchema.safeParse({ showForm: true, form: { action } }).success).toBe(false);
    }
  });
});
