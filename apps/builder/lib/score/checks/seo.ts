import { fill, messagesNow } from '../../i18n';
import type { Check, Suggestion } from '../types';

/** Search engines cut longer descriptions; under this many letters there is little to show. */
const SHORT_DESCRIPTION = 50;
const SHORT_TITLE = 10;
const TEXT = new Set(['title', 'description']);

/** The fields search engines and link previews read. The web address is the `site-url` check. */
export const seo: Check = {
  id: 'seo',
  category: 'seo',
  run: ({ site }) => {
    const out: Suggestion[] = [];
    const add = (id: string, message: string, weight: number, field: string) =>
      // The AI writes text only: a picture is the person's to add.
      out.push({
        id,
        message,
        weight,
        path: `site.${field}`,
        ...(TEXT.has(field) ? { skill: 'fix-seo' as const } : {})
      });
    const description = site.description.trim().length;
    if (!description) add('seo-description', messagesNow().score.seoDescription, 3, 'description');
    else if (description < SHORT_DESCRIPTION)
      add(
        'seo-description-short',
        fill(messagesNow().score.seoDescriptionShort, { min: SHORT_DESCRIPTION }),
        2,
        'description'
      );
    // A blank title is already a `problems` suggestion.
    const title = site.title.trim().length;
    if (title && title < SHORT_TITLE) add('seo-title', messagesNow().score.seoTitle, 2, 'title');
    if (!site.ogImage) add('seo-share-image', messagesNow().score.seoShare, 2, 'ogImage');
    if (!site.favicon) add('seo-favicon', messagesNow().score.seoFavicon, 1, 'favicon');
    return out;
  }
};
