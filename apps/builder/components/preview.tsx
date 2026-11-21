'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { buildTokenCss, htmlAttributes, Page, translateConfig } from '@portfolioforge/engine';
import type { ThemeId } from '@portfolioforge/schema';
import { registry } from '@portfolioforge/sections';
import { getTheme } from '@portfolioforge/themes';
import { partAt, targetsFor } from '../lib/highlight';
import type { FromPreview, ToPreview } from '../lib/messages';

const post = (msg: FromPreview) => window.parent.postMessage(msg, location.origin);
/** How long a changed part stays outlined. preview.css fades it over the same time. */
const MARK_MS = 1600;
/** Enough to show the change, few enough to stay cheap on a long page. */
const MARK_MAX = 24;
/** <html> attributes a visitor can change from inside the page. */
const VISITOR_ATTRS = ['data-mode', 'data-palette'];

/** Renders the real engine inside the builder's iframe. It only ever receives valid configs. */
export function Preview() {
  const [state, setState] = useState<ToPreview | null>(null);

  useEffect(() => {
    const onMessage = (e: MessageEvent<ToPreview>) => {
      if (e.origin !== location.origin || e.source !== window.parent || e.data?.type !== 'config') return;
      setState(e.data);
    };
    // Links must not navigate the preview away; a click selects the section (and the part under it) instead.
    const pick = (e: MouseEvent, menu?: boolean) => {
      const target = e.target as Element;
      // A tap in a hero game, on its tabs or on the scene's pause button plays it, and one in the contact form fills or
      // sends it; on a phone a select would switch away to the form.
      if (target.closest('.pf-game, .pf-game-tabs, .pf-scene-toggle, form[data-contact]')) return;
      const section = target.closest<HTMLElement>('.pf-section');
      const id = section?.id ?? '';
      // Only the parts the page's theme draws.
      const part = partAt(target, getTheme(document.documentElement.dataset.theme as ThemeId).parts);
      if (!id && !part) return;
      if (menu) e.preventDefault();
      // The list item under the pointer, if it is in this section (not one of a section nested inside it).
      const mark = target.closest<HTMLElement>('[data-pf-item]');
      const index = mark && mark.closest('.pf-section') === section ? Number(mark.dataset.pfItem) : NaN;
      const item = Number.isInteger(index) && index >= 0 ? index : undefined;
      const control = !!target.closest('button, summary, input, select, textarea, [role="button"]');
      post({ type: 'select', id, item, part, menu: menu ? { x: e.clientX, y: e.clientY } : undefined, control });
    };
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element).closest('a');
      if (link) e.preventDefault();
      // The page's language switch shows that language here instead of leaving the preview.
      const tag = link?.closest('[data-pf-languages]') && link.getAttribute('hreflang');
      if (link && tag) {
        link.closest('details')?.removeAttribute('open');
        return post({ type: 'language', tag });
      }
      pick(e);
    };
    const onMenu = (e: MouseEvent) => pick(e, true);
    window.addEventListener('message', onMessage);
    document.addEventListener('click', onClick);
    document.addEventListener('contextmenu', onMenu);
    post({ type: 'ready' });
    return () => {
      window.removeEventListener('message', onMessage);
      document.removeEventListener('click', onClick);
      document.removeEventListener('contextmenu', onMenu);
    };
  }, []);

  const main = state?.config;
  const language = state?.language;
  // The page in the language picked; the main one is the same object, so the effects below run once per change.
  const config = useMemo(
    () => main && translateConfig(main, language ?? main.site.language, registry),
    [main, language]
  );
  // What the config last set for the parts a visitor can switch in the page (Day/Night, palette).
  const applied = useRef<Record<string, string | undefined>>({});
  useEffect(() => {
    if (!config) return;
    const html = document.documentElement;
    let attrs: Record<string, string | undefined> = htmlAttributes(config);
    // Set only while visitors may switch theme (look.visitorThemes).
    if (!attrs['data-visitor-looks']) html.removeAttribute('data-visitor-looks');
    // Set only while look.style.modeSwitch is (the theme's own switch otherwise).
    if (!attrs['data-mode-switch']) html.removeAttribute('data-mode-switch');
    // A visitor's theme pick in the preview stays while the config keeps its own theme and still offers that one.
    const looks: Record<string, Record<string, string>> = JSON.parse(attrs['data-visitor-looks'] ?? '{}');
    const shown = html.getAttribute('data-theme');
    if (shown && shown !== attrs['data-theme'] && applied.current['data-theme'] === attrs['data-theme'] && looks[shown])
      attrs = {
        ...Object.fromEntries(Object.entries(attrs).filter(([k]) => !k.startsWith('data-opt-'))),
        ...looks[shown]
      };
    // The own choices (data-opt-*) of a theme no longer shown go.
    for (const k of html.getAttributeNames()) if (k.startsWith('data-opt-') && !(k in attrs)) html.removeAttribute(k);
    for (const [k, v] of Object.entries(attrs)) {
      // className is the server's dark class: the preview sets `dark` itself from the mode.
      if (k === 'className') continue;
      // A visitor's own pick in the preview stays until the config changes that same setting.
      if (VISITOR_ATTRS.includes(k) && applied.current[k] === v && html.hasAttribute(k)) continue;
      if (v !== undefined) html.setAttribute(k, v);
    }
    // Mode "system" sets no data-mode: drop it only when the config itself moved to system.
    if (attrs['data-mode'] === undefined && applied.current['data-mode'] !== undefined)
      html.removeAttribute('data-mode');
    for (const k of VISITOR_ATTRS) applied.current[k] = attrs[k];
    applied.current['data-theme'] = config.look.theme;
  }, [config]);

  const selected = state?.selected;
  useEffect(() => {
    document.querySelectorAll('[data-pf-selected]').forEach((el) => el.removeAttribute('data-pf-selected'));
    const el = selected ? document.getElementById(selected) : null;
    el?.setAttribute('data-pf-selected', '');
    el?.scrollIntoView({ block: 'nearest' });
  }, [selected, config]);

  // After a design edit: outline the parts it changed for a moment, and scroll to one if none is in view.
  const changedKey = state?.changed?.key;
  const changedAt = state?.changed?.at;
  useEffect(() => {
    const selector = changedKey ? targetsFor(changedKey) : null;
    if (!selector) return;
    const marks = [...document.querySelectorAll<HTMLElement>(selector)]
      .filter((el) => el.getClientRects().length > 0)
      .slice(0, MARK_MAX);
    if (!marks.length) return;
    const inView = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      return r.bottom > 0 && r.top < innerHeight;
    };
    // A part in the page counts over its small copy in the top bar (the avatar), which is always in view.
    const inPage = marks.filter((el) => el.closest('#main'));
    const pool = inPage.length ? inPage : marks;
    if (!pool.some(inView)) {
      const distance = (el: HTMLElement) => Math.abs(el.getBoundingClientRect().top - innerHeight / 2);
      const nearest = pool.reduce((a, b) => (distance(b) < distance(a) ? b : a));
      // Centre, so the sticky top bar does not cover it. Instant: in testing, a smooth scroll did not move this iframe.
      nearest.scrollIntoView({ block: 'center' });
    }
    for (const el of marks) el.setAttribute('data-pf-changed', '');
    const clear = () => marks.forEach((el) => el.removeAttribute('data-pf-changed'));
    const timer = setTimeout(clear, MARK_MS);
    return () => {
      clearTimeout(timer);
      clear();
    };
  }, [changedKey, changedAt]);

  if (!config) return null;
  return (
    <>
      <style>{buildTokenCss(config)}</style>
      <Page config={main!} registry={registry} language={config.site.language} cut={false} />
    </>
  );
}
