'use client';
import { useEffect, useState } from 'react';
import { buildTokenCss, htmlAttributes, Page } from '@portfolioforge/engine';
import { registry } from '@portfolioforge/sections';
import type { FromPreview, ToPreview } from '../lib/messages';

const post = (msg: FromPreview) => window.parent.postMessage(msg, location.origin);

/** Renders the real engine inside the builder's iframe. It only ever receives valid configs. */
export function Preview() {
  const [state, setState] = useState<ToPreview | null>(null);

  useEffect(() => {
    const onMessage = (e: MessageEvent<ToPreview>) => {
      if (e.origin !== location.origin || e.source !== window.parent || e.data?.type !== 'config') return;
      setState(e.data);
    };
    // Links must not navigate the preview away; a click selects the section instead.
    const onClick = (e: MouseEvent) => {
      const target = e.target as Element;
      if (target.closest('a')) e.preventDefault();
      // A tap in a hero game plays the game; on a phone a select would switch away to the form.
      if (target.closest('.pf-game')) return;
      const section = target.closest<HTMLElement>('.pf-section');
      if (section) post({ type: 'select', id: section.id });
    };
    window.addEventListener('message', onMessage);
    document.addEventListener('click', onClick);
    post({ type: 'ready' });
    return () => {
      window.removeEventListener('message', onMessage);
      document.removeEventListener('click', onClick);
    };
  }, []);

  const config = state?.config;
  useEffect(() => {
    if (!config) return;
    const html = document.documentElement;
    html.removeAttribute('data-mode');
    for (const [k, v] of Object.entries(htmlAttributes(config))) html.setAttribute(k, v);
  }, [config]);

  const selected = state?.selected;
  useEffect(() => {
    document.querySelectorAll('[data-pf-selected]').forEach((el) => el.removeAttribute('data-pf-selected'));
    const el = selected ? document.getElementById(selected) : null;
    el?.setAttribute('data-pf-selected', '');
    el?.scrollIntoView({ block: 'nearest' });
  }, [selected, config]);

  if (!config) return null;
  return (
    <>
      <style>{buildTokenCss(config)}</style>
      <Page config={config} registry={registry} />
    </>
  );
}
