import { expect, it } from 'vitest';
import { paper } from './theme';

// Paper's portrait clips the dashed ring, so the builder must not offer it (OPT-5).
it('Paper hides the dashed avatar ring', () => {
  expect(paper.hide?.avatarRing).toContain('dashed');
});
