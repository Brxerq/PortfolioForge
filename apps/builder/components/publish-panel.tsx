'use client';
import { useEffect, useRef, useState } from 'react';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { CheckField, TextField } from '@portfolioforge/ui';
import { fill, messagesNow, useT } from '../lib/i18n';
import { buildText } from '../lib/export/build-text';
import { pagesUrl, repoFromUrl, repoName, sameUrl } from '../lib/export/pages-url';
import { saveToSite } from '../lib/site-api';
import type { Store } from '../lib/store';
import { Said } from './said';

type Note = { ok: boolean; text: string; link?: string } | null;

/**
 * "Publish to GitHub Pages" in the Export dialog. A first press asks the builder whether gh and git are ready
 * (only then does anything go to GitHub); the second sets the site address, saves, exports and pushes.
 */
export function PublishPanel({ config, store, ready }: { config: PortfolioConfig; store: Store; ready: boolean }) {
  const t = useT().exporter.publish;
  const [login, setLogin] = useState<string | null>(null);
  const [repo, setRepo] = useState(() => repoFromUrl(config.site.url));
  const [busy, setBusy] = useState<'check' | 'publish' | 'profile' | null>(null);
  // The profile repo exists already: its README is replaced only once the person ticks the box.
  const [askReplace, setAskReplace] = useState(false);
  const [replace, setReplace] = useState(false);
  const [note, setNote] = useState<Note>(null);
  const abort = useRef<AbortController | null>(null);
  // Closing the dialog stops a check or a publish that is still running.
  useEffect(() => () => abort.current?.abort(), []);

  const errorText = (body: { error?: string; step?: string; url?: string; repo?: string }) => {
    const p = messagesNow().exporter.publish;
    const code = body.error as keyof typeof p.errors | undefined;
    if (code && code in p.errors)
      return fill(p.errors[code], {
        url: body.url ?? '',
        repo: body.repo ?? '',
        step: p.steps[body.step as keyof typeof p.steps] ?? ''
      });
    // An export problem: the same words as Export shows.
    return body.error ? (buildText(body.error, messagesNow())?.text ?? body.error) : p.errors.unreachable;
  };

  const call = async (init?: RequestInit) => {
    abort.current = new AbortController();
    try {
      const res = await fetch('/api/publish', { cache: 'no-store', signal: abort.current.signal, ...init });
      return { ok: res.ok, body: (await res.json()) as Record<string, string> };
    } catch {
      return { ok: false, body: { error: abort.current.signal.aborted ? 'stopped' : 'unreachable' } };
    } finally {
      abort.current = null;
    }
  };

  const check = async () => {
    setBusy('check');
    setNote({ ok: true, text: t.checking });
    const { ok, body } = await call();
    setBusy(null);
    if (ok && body.login) {
      setLogin(body.login);
      setNote(null);
    } else setNote({ ok: false, text: errorText(body) });
  };

  const url = login && repoName(repo) ? pagesUrl(login, repo) : '';
  const publish = async () => {
    if (!login || !url) return setNote({ ok: false, text: t.errors.badName });
    setBusy('publish');
    setNote({ ok: true, text: t.working });
    // The site is built for its address, so the address is set first: one Undo step, like any edit.
    let next = config;
    if (!sameUrl(config.site.url, url)) {
      next = { ...config, site: { ...config.site, url } };
      store.change('publish:url', (c) => ({ ...c, site: { ...c.site, url } }));
    }
    const saved = await saveToSite(next);
    if (!saved.ok) {
      setBusy(null);
      return setNote({ ok: false, text: saved.message });
    }
    store.saved(next, saved.config);
    const { ok, body } = await call({
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ repo })
    });
    setBusy(null);
    setNote(
      ok && body.url
        ? { ok: true, text: fill(t.done, { url: body.url }), link: body.actions }
        : { ok: false, text: errorText(body) }
    );
  };

  const publishProfile = async () => {
    setBusy('profile');
    setNote({ ok: true, text: t.profile.working });
    const { ok, body } = await call({
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profile: true, replace })
    });
    setBusy(null);
    if (body.error === 'profileExists') setAskReplace(true);
    setNote(
      ok && body.url
        ? { ok: true, text: fill(t.profile.done, { url: body.url }) }
        : { ok: false, text: errorText(body) }
    );
  };

  return (
    <section className="pf-export-publish" aria-labelledby="pf-publish-title">
      <h3 id="pf-publish-title">{t.open}</h3>
      {login === null ? (
        <div className="pf-actions">
          <button type="button" className="pf-button" disabled={!ready || busy !== null} onClick={check}>
            {t.open}
          </button>
        </div>
      ) : (
        <>
          <p className="pf-field-hint">{fill(t.as, { login })}</p>
          <TextField
            label={t.repo}
            value={repo}
            maxLength={100}
            hint={fill(t.repoHint, { login: login.toLowerCase() })}
            error={repoName(repo) ? undefined : t.errors.badName}
            onChange={setRepo}
          />
          {url && <p className="pf-field-hint">{fill(t.address, { url })}</p>}
          <p className="pf-field-hint">{t.public}</p>
          <div className="pf-actions">
            <button
              type="button"
              className="pf-button"
              data-primary
              disabled={!ready || busy !== null || !url}
              onClick={publish}
            >
              {t.button}
            </button>
            {busy && (
              <button type="button" className="pf-button" onClick={() => abort.current?.abort()}>
                {messagesNow().exporter.cancel}
              </button>
            )}
          </div>
          <h4>{t.profile.title}</h4>
          <p className="pf-field-hint">{fill(t.profile.hint, { repo: `${login}/${login}` })}</p>
          {askReplace && (
            <CheckField
              label={fill(t.profile.replace, { repo: `${login}/${login}` })}
              checked={replace}
              disabled={busy !== null}
              onChange={setReplace}
            />
          )}
          <div className="pf-actions">
            <button
              type="button"
              className="pf-button"
              disabled={!ready || busy !== null || (askReplace && !replace)}
              onClick={publishProfile}
            >
              {t.profile.button}
            </button>
          </div>
        </>
      )}
      <p className="pf-export-note" role="status" data-ok={note?.ok}>
        {note?.ok !== false && note?.text}
        {note?.ok && note.link && (
          <>
            {' '}
            <a href={note.link} target="_blank" rel="noreferrer">
              {t.progress}
            </a>
          </>
        )}
      </p>
      {note?.ok === false && (
        <p className="pf-export-note" role="alert" data-ok="false">
          <Said text={note.text} />
        </p>
      )}
    </section>
  );
}
