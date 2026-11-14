import { z } from 'zod';
import { fence, RULES } from '../types';
import { proposeValue } from '../propose';
import { guardFacts, type Skill } from './types';

// The lengths the `seo` score check asks for, and the schema's limits.
const Reply = z.strictObject({
  title: z.string().trim().min(10).max(70),
  description: z.string().trim().min(50).max(160)
});

/** Writes the site title and description that search results and link previews show. */
export const fixSeo: Skill = {
  id: 'fix-seo',
  label: 'Write my site title and description',
  scope: 'site',
  needsAi: true,
  sends: 'your name, headline, bio, site title and description',
  run: async (config, ask, signal) => {
    const { name, headline, bio } = config.profile;
    const { title, description } = config.site;
    const r = await proposeValue({
      config,
      schema: Reply,
      system: `You write the title and the description a search engine shows for a person's portfolio page.
Title: the person's name and what they do, 10 to 70 letters. Description: one or two sentences, 50 to 160 letters. Use only what you are given.
${RULES}`,
      user: `Profile and site:\n${fence('content', JSON.stringify({ name, headline, bio, title, description }))}`,
      apply: (c, value) => {
        const sent = [name, headline, ...bio, title, description].join('\n');
        guardFacts('site.title', sent, value.title);
        guardFacts('site.description', sent, value.description);
        return { ...c, site: { ...c.site, ...value } };
      },
      ask,
      signal
    });
    if (!r.ok) throw new Error(r.message);
    return r.proposal.proposed;
  }
};
