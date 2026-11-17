import type { Metadata } from 'next';
import { homeOf, Page, translateConfig } from '@portfolioforge/engine';
import { postPath, PostPage, posts, registry } from '@portfolioforge/sections';
import { basePath } from '../../lib/base-path';
import { config } from '../../lib/config';
import { postMetadata } from '../../lib/metadata';
import { routeOf } from '../../lib/routes';

type Props = { params: Promise<{ lang?: string[] }> };

/** The post an address names, in its page's language. The build writes only addresses that have one (lib/routes.ts). */
async function postOf(params: Props['params']) {
  const { language = config.site.language, slug } = routeOf((await params).lang);
  if (slug === undefined) return { language };
  const page = translateConfig(config, language, registry);
  return { language, page, found: posts(page).find((p) => p.post.slug === slug) };
}

// A post has its own title, description, canonical and share tags; a language's page keeps the layout's.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { language, found } = await postOf(params);
  return found ? postMetadata(config, language, found.post.slug) : {};
}

export default async function Home({ params }: Props) {
  const { language, page, found } = await postOf(params);
  if (!page || !found) return <Page config={config} registry={registry} basePath={basePath} language={language} />;
  return (
    <Page config={config} registry={registry} basePath={basePath} language={language} path={postPath(found.post.slug)}>
      <PostPage config={page} found={found} basePath={basePath} home={homeOf(config, language, basePath)} />
    </Page>
  );
}
