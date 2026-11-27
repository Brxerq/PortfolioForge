'use client';
import { useEffect, useState } from 'react';
import { StringsProvider, ThemeSwitch, VisitorThemes } from '@portfolioforge/themes/visitor-shell';
import type { ShellStrings } from '@portfolioforge/themes';

export type NotFoundText = { tag: string; dir: 'ltr' | 'rtl'; title: string; home: string; shell: ShellStrings };

// A static export has one 404 file, so the language comes from the first path segment once the page is in the browser.
// The visitor's saved theme is already on <html> (the pre-paint script); `themes` offers the same switch as the page.
export function NotFoundBody({
  texts,
  basePath,
  themes
}: {
  texts: NotFoundText[];
  basePath: string;
  themes: { id: string; label: string }[];
}) {
  const [text, setText] = useState(texts[0]!);
  useEffect(() => {
    const first = location.pathname.slice(basePath.length).split('/')[1];
    const found = texts.find((t, i) => i > 0 && t.tag === first);
    if (!found) return;
    setText(found);
    document.documentElement.lang = found.tag;
    document.documentElement.dir = found.dir;
    document.title = document.title.replace(texts[0]!.title, found.title);
  }, [texts, basePath]);
  const home = text === texts[0] ? `${basePath}/` : `${basePath}/${text.tag}/`;
  return (
    <StringsProvider value={text.shell}>
      <VisitorThemes.Provider value={themes}>
        <main id="main" className="pf-column pf-not-found" style={{ paddingInline: 'var(--space-5)' }}>
          <h1>{text.title}</h1>
          <a className="pf-button" data-primary="" href={home}>
            {text.home}
          </a>
          <ThemeSwitch className="pf-button" />
        </main>
      </VisitorThemes.Provider>
    </StringsProvider>
  );
}
