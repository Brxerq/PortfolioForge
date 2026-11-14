import { messagesNow } from '../../i18n';
import type { Check } from '../types';

/** No web address: the page has no canonical link, sitemap or social image link. */
export const siteUrl: Check = {
  id: 'site-url',
  category: 'seo',
  run: ({ site }) =>
    site.url
      ? []
      : [
          {
            id: 'site-url',
            message: messagesNow().score.siteUrl,
            weight: 3,
            path: 'site.url'
          }
        ]
};
