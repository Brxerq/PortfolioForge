import type { Metadata } from 'next';
import { config } from '../lib/config';
import { RootLayout } from '../lib/root';

// The root layout lives in [[...lang]], one per language, so Next's 404 page needs its own <html>.
export const metadata: Metadata = { title: config.site.title };

export default function NotFound() {
  return (
    <RootLayout config={config}>
      <main className="pf-column">
        <h1>404</h1>
      </main>
    </RootLayout>
  );
}
