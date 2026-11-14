import { config } from '../lib/config';
import { RootLayout } from '../lib/root';

// With one root layout per language there is no shared root, so Next's 404 page needs its own <html>.
export default function NotFound() {
  return (
    <RootLayout config={config}>
      <main className="pf-column">
        <h1>404</h1>
      </main>
    </RootLayout>
  );
}
