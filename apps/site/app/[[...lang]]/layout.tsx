import type { ReactNode } from 'react';
import { config } from '../../lib/config';
import { metadataFor, RootLayout } from '../../lib/root';

// One root layout for every language: `/` is the main language (no segment), `/<tag>/` each translation. The
// list is never empty, as Next's static export needs, and this is the only dynamic segment at the root.
export const dynamicParams = false;
export const generateStaticParams = () => [
  { lang: [] },
  ...(config.translations ?? []).map((t) => ({ lang: [t.language] }))
];
type Props = { params: Promise<{ lang?: string[] }> };
const languageOf = async (params: Props['params']) => (await params).lang?.[0];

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
