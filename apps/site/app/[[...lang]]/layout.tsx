import type { ReactNode } from 'react';
import { config } from '../../lib/config';
import { configFor, LANGUAGES } from '../../lib/languages';
import { metadataFor, RootLayout } from '../../lib/root';

// One root layout for every language: `/` is the main language (no segment), `/<tag>/` each translation.
export const dynamicParams = false;
export const generateStaticParams = () => [{ lang: [] }, ...LANGUAGES.map((l) => ({ lang: [l] }))];
type Props = { params: Promise<{ lang?: string[] }> };
const pick = async (params: Props['params']) => (await params).lang?.[0];
export async function generateMetadata({ params }: Props) {
  const lang = await pick(params);
  return metadataFor(lang ? configFor(lang) : config, config.site.language, lang ? `/${lang}/` : '/');
}
export default async function Layout({ children, params }: Props & { children: ReactNode }) {
  const lang = await pick(params);
  return <RootLayout config={lang ? configFor(lang) : config}>{children}</RootLayout>;
}
