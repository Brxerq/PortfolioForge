import { z } from 'zod';
import { Profile } from '@portfolioforge/schema';
import { fence, RULES } from '../types';
import { proposeValue } from '../propose';
import { guardFacts, type Skill } from './types';

const Reply = z.strictObject({ bio: Profile.shape.bio.min(1) });

/** Rewrites the bio into two or three clear sentences, from what it says now and the headline only. */
export const rewriteBio: Skill = {
  id: 'rewrite-bio',
  label: 'Rewrite my bio',
  scope: 'profile',
  needsAi: true,
  sends: 'your bio and headline',
  run: async (config, ask, signal) => {
    const { bio, headline } = config.profile;
    // Nothing to rewrite: an AI would have to make the bio up.
    if (!bio.join('').trim()) throw new Error('Write a few words in your bio first. The AI rewrites what is there.');
    const r = await proposeValue({
      config,
      schema: Reply,
      system: `You rewrite the bio on a person's portfolio page.
Make it clear and friendly: one to three short paragraphs, 80 letters or more in all. Use only what the bio and the headline say.
Bio paragraphs may use **bold**, *italic* and [link](https://...). Keep every link the bio has.
${RULES}`,
      user: `Headline and bio:\n${fence('content', JSON.stringify({ headline, bio }))}`,
      apply: (c, value) => {
        guardFacts('profile.bio', [headline, ...bio].join('\n'), value.bio.join('\n'), true);
        return { ...c, profile: { ...c.profile, bio: value.bio } };
      },
      ask,
      signal
    });
    if (!r.ok) throw new Error(r.message);
    return r.proposal.proposed;
  }
};
