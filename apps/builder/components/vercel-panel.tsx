'use client';
import { useEffect, useId, useRef, useState } from 'react';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { TextField } from '@portfolioforge/ui';
import { fill, messagesNow, useT } from '../lib/i18n';
import { buildText } from '../lib/export/build-text';
import { sameUrl } from '../lib/export/pages-url';
import { ownDomain, projectName } from '../lib/export/vercel-name';
import { saveToSite } from '../lib/site-api';
import type { Store } from '../lib/store';
import { Said } from './said';

type Note = { ok: boolean; text: string; link?: string } | null;
type Account = { hasKey: boolean; login?: string; keyLast4?: string };
type Reply = { ok: boolean; body: Record<string, string> };

/**
 * "Publish to Vercel" in the Export dialog. A first press asks the builder whether a Vercel key is saved (only
 * then does anything go to Vercel); without one it asks for the key. Publish makes the project, sets the site
 * address to it, saves, exports and uploads.
 */
export function VercelPanel({ config, store, ready }: { config: PortfolioConfig; store: Store; ready: boolean }) {
  const t = useT().exporter.vercel;
  const id = useId();
  const [account, setAccount] = useState<Account | null>(null);
  const [key, setKey] = useState('');
  const [project, setProject] = useState('portfolio');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<Note>(null);
  const abort = useRef<AbortController | null>(null);
  // Closing the dialog stops a check or a publish that is still running.
  useEffect(() => () => abort.current?.abort(), []);

  const errorText = (body: Record<string, string>) => {
    const v = messagesNow().exporter.vercel;
    const code = body.error as keyof typeof v.errors | undefined;
    if (code && code in v.errors)
      return fill(v.errors[code], {
        project: body.project ?? '',
        step: v.steps[body.step as keyof typeof v.steps] ?? ''
      });
    // An export problem: the same words as Export shows.
    return body.error ? (buildText(body.error, messagesNow())?.text ?? body.error) : v.errors.unreachable;
  };

  const call = async (init?: RequestInit): Promise<Reply> => {
    abort.current = new AbortController();
    try {
      const res = await fetch('/api/vercel', { cache: 'no-store', signal: abort.current.signal, ...init });
      return { ok: res.ok, body: (await res.json()) as Record<string, string> };
    } catch {
      return { ok: false, body: { error: abort.current.signal.aborted ? 'stopped' : 'unreachable' } };
    } finally {
      abort.current = null;
    }
  };
  const json = (method: string, body: unknown): RequestInit => ({
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  const run = async (job: () => Promise<void>) => {
    setBusy(true);
    try {
      await job();
    } finally {
      setBusy(false);
    }
  };

  const check = () =>
    run(async () => {
      setNote({ ok: true, text: t.checking });
      const { ok, body } = await call();
      if (ok) {
        setAccount(body as unknown as Account);
        setNote(null);
      } else if (body.error === 'badKey') {
        setAccount({ hasKey: false });
        setNote({ ok: false, text: errorText(body) });
      } else setNote({ ok: false, text: errorText(body) });
    });

  const saveKey = () =>
    run(async () => {
      setNote({ ok: true, text: t.checking });
      const { ok, body } = await call(json('PUT', { key }));
      setKey('');
      if (ok) {
        setAccount(body as unknown as Account);
        setNote(null);
      } else setNote({ ok: false, text: errorText(body) });
    });

  const removeKey = () =>
    run(async () => {
      const { ok, body } = await call(json('PUT', { disconnect: true }));
      if (ok) setAccount({ hasKey: false });
      setNote(ok ? { ok: true, text: t.removed } : { ok: false, text: errorText(body) });
    });

  /** Sets the site address, saves, and puts the site online: the address Vercel answers. */
  const deployAt = async (from: PortfolioConfig, url: string): Promise<Reply & { config: PortfolioConfig }> => {
    let next = from;
    if (!sameUrl(from.site.url, url)) {
      next = { ...from, site: { ...from.site, url } };
      store.change('vercel:url', (c) => ({ ...c, site: { ...c.site, url } }));
    }
    const saved = await saveToSite(next);
    if (!saved.ok) return { ok: false, body: { error: saved.message }, config: next };
    store.saved(next, saved.config);
    return { ...(await call(json('POST', { step: 'deploy', project }))), config: next };
  };

  const publish = () =>
    run(async () => {
      setNote({ ok: true, text: t.working });
      const prepared = await call(json('POST', { step: 'prepare', project }));
      if (!prepared.ok || !prepared.body.url) return setNote({ ok: false, text: errorText(prepared.body) });
      // An own domain stays the site address; else the project's Vercel address.
      const own = ownDomain(config.site.url);
      let done = await deployAt(config, own ?? prepared.body.url);
      // Before the first deploy Vercel may not say its address: when it gave another, build for that one.
      if (done.ok && !own && done.body.url && !sameUrl(done.body.url, prepared.body.url))
        done = await deployAt(done.config, done.body.url);
      setNote(
        done.ok && done.body.url
          ? { ok: true, text: t.done, link: own ?? done.body.url }
          : { ok: false, text: errorText(done.body) }
      );
    });

  return (
    <section className="pf-export-publish" aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`}>{t.open}</h3>
      {account === null ? (
        <div className="pf-actions">
          <button type="button" className="pf-button" disabled={!ready || busy} onClick={check}>
            {t.open}
          </button>
        </div>
      ) : !account.hasKey ? (
        <>
          <div className="pf-field">
            <label htmlFor={`${id}-key`}>{t.key}</label>
            <input
              id={`${id}-key`}
              type="password"
              autoComplete="off"
              spellCheck={false}
              dir="ltr"
              value={key}
              aria-describedby={`${id}-key-hint`}
              onChange={(e) => setKey(e.target.value.trim())}
            />
            <p id={`${id}-key-hint`} className="pf-field-hint">
              {t.keyHint}{' '}
              <a href="https://vercel.com/account/tokens" target="_blank" rel="noreferrer">
                {t.keyLink}
              </a>
            </p>
          </div>
          <div className="pf-actions">
            <button type="button" className="pf-button" disabled={busy || !key} onClick={saveKey}>
              {t.save}
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="pf-field-hint">
            {fill(t.as, { login: account.login ?? '', last4: account.keyLast4 ?? '' })}{' '}
            <button type="button" className="pf-link-button" disabled={busy} onClick={removeKey}>
              {t.remove}
            </button>
          </p>
          <TextField
            label={t.project}
            value={project}
            maxLength={100}
            hint={t.projectHint}
            error={projectName(project) ? undefined : t.errors.badName}
            onChange={setProject}
          />
          <p className="pf-field-hint">{t.public}</p>
          <div className="pf-actions">
            <button
              type="button"
              className="pf-button"
              data-primary
              disabled={!ready || busy || !projectName(project)}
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
        </>
      )}
      <p className="pf-export-note" role="status" data-ok={note?.ok}>
        {note?.ok !== false && note?.text}
        {note?.ok && note.link && (
          <>
            {' '}
            <a href={note.link} target="_blank" rel="noreferrer">
              {note.link}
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
