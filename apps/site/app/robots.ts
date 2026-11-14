import type { MetadataRoute } from 'next';
import { config } from '../lib/config';
import { siteUrl } from '../lib/site-files';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  const url = siteUrl(config);
  return { rules: { userAgent: '*', allow: '/' }, ...(url && { sitemap: `${url}/sitemap.xml` }) };
}
