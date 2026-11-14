import { Site, type PortfolioConfig } from '@portfolioforge/schema';
import { fill, messagesNow, type Messages } from '../i18n';

/** What search results and link cards show before they cut the text. */
export const SHOWN = { title: 60, description: 160 } as const;

/** The schema's own limits (a longer value is an error, not a warning). */
const max = (key: 'title' | 'description') => Site.shape[key].maxLength ?? Infinity;

/** Plain-language warnings for the search and share fields, in the builder's language `m`; each names its limit. */
export function warnings(site: PortfolioConfig['site'], m: Messages = messagesNow()): string[] {
  const t = m.siteKit;
  const out: string[] = [];
  const title = site.title.trim().length;
  const description = site.description.trim().length;
  if (!title) out.push(fill(t.noTitle, { shown: SHOWN.title }));
  else if (title > SHOWN.title) out.push(fill(t.longTitle, { n: title, shown: SHOWN.title, max: max('title') }));
  if (!description) out.push(fill(t.noDescription, { shown: SHOWN.description }));
  else if (description > SHOWN.description)
    out.push(fill(t.longDescription, { n: description, shown: SHOWN.description, max: max('description') }));
  if (!site.url) out.push(t.noUrl);
  return out;
}
