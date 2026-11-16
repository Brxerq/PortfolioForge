'use client';
import { useEffect, useState } from 'react';

export type NotFoundText = { tag: string; dir: 'ltr' | 'rtl'; title: string; home: string };

// A static export has one 404 file, so the language comes from the first path segment once the page is in the browser.
export function NotFoundBody({ texts, basePath }: { texts: NotFoundText[]; basePath: string }) {
  const [text, setText] = useState(texts[0]!);
  useEffect(() => {
    const first = location.pathname.slice(basePath.length).split('/')[1];
    const found = texts.find((t, i) => i > 0 && t.tag === first);
    if (!found) return;
    setText(found);
    document.documentElement.lang = found.tag;
    document.documentElement.dir = found.dir;
  }, [texts, basePath]);
  const home = text === texts[0] ? `${basePath}/` : `${basePath}/${text.tag}/`;
  return (
    <main id="main" className="pf-column pf-not-found">
      <h1>{text.title}</h1>
      <a className="pf-button" data-primary="" href={home}>
        {text.home}
      </a>
    </main>
  );
}
