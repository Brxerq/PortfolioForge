import type { ReactNode } from 'react';
import { config } from '../../lib/config';
import { metadataFor, RootLayout } from '../../lib/root';
import { routeOf, routes } from '../../lib/routes';

// One root layout for every page: `/` is the main language (no segment), `/<tag>/` each translation, and a blog
// post sits under its language at `blog/<slug>/` (lib/routes.ts). The list is never empty, as Next's static export
// needs, and this is the only dynamic segment at the root.
export const dynamicParams = false;
export const generateStaticParams = () => routes(config).map((lang) => ({ lang }));
type Props = { params: Promise<{ lang?: string[] }> };
const languageOf = async (params: Props['params']) => routeOf(config, (await params).lang).language;

export async function generateMetadata({ params }: Props) {
  return metadataFor(config, await languageOf(params));
}

export default async function Layout({ children, params }: Props & { children: ReactNode }) {
  return (
    <RootLayout config={config} language={await languageOf(params)}>
      {children}
    </RootLayout>
  );
}
