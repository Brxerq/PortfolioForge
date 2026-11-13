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
            message: 'Add the web address the site will live at.',
            weight: 3,
            path: 'site.url',
            skill: 'fix-seo'
          }
        ]
};
