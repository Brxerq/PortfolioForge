import type { Metadata } from 'next';
import { homeOf, Page, translateConfig } from '@portfolioforge/engine';
import { postPath, PostPage, posts, registry } from '@portfolioforge/sections';
import { basePath } from '../../lib/base-path';
import { config } from '../../lib/config';
import { listMetadata, postMetadata } from '../../lib/metadata';
import { routeOf } from '../../lib/routes';

type Props = { params: Promise<{ lang?: string[] }> };

/** The post or list page an address names, in its page's language. The build writes only addresses that have one (lib/routes.ts). */
async function pageOf(params: Props['params']) {
  const { language = config.site.language, slug, list } = routeOf(config, (await params).lang);
  if (slug === undefined) return { language, list };
  const page = translateConfig(config, language, registry);
  return { language, page, found: posts(page).find((p) => p.post.slug === slug) };
}

// A post and a list page have their own title, description, canonical and share tags; a language's page keeps the layout's.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { language, found, list } = await pageOf(params);
  if (found) return postMetadata(config, language, found.post.slug);
  return list ? listMetadata(config, language, list) : {};
}

export default async function Home({ params }: Props) {
  const { language, page, found, list } = await pageOf(params);
  if (list)
    return (
      <Page
        config={config}
        registry={registry}
        basePath={basePath}
        language={language}
        path={list.path}
        only={list.ids}
      />
    );
  if (!page || !found) return <Page config={config} registry={registry} basePath={basePath} language={language} />;
  return (
    <Page config={config} registry={registry} basePath={basePath} language={language} path={postPath(found.post.slug)}>
      <PostPage config={page} found={found} basePath={basePath} home={homeOf(config, language, basePath)} />
    </Page>
  );
}
