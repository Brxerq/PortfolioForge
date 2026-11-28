'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { TextField } from '@portfolioforge/ui';
import { saveAiSettings, useAiSettings } from '../lib/ai/client';
import { fill, messagesNow, useT } from '../lib/i18n';
import { buildText } from '../lib/export/build-text';
import { saveToSite } from '../lib/site-api';
import { PublishPanel } from './publish-panel';
import { VercelPanel } from './vercel-panel';
import { Said } from './said';
import type { SlotProps } from './slots/types';
import './export-dialog.css';

type What = 'site' | 'zip' | 'readme';
type Note = { ok: boolean; text: string; detail?: string } | null;
type Folder = { dir: string; problem: string; fromEnv: boolean };

const subPath = (url?: string) => {
  try {
    return url ? new URL(url).pathname.replace(/\/+$/, '') : '';
  } catch {
    return '';
  }
};

/** Export: saves the draft to the site, builds it and writes a folder that is a ready repo, or a zip of it. */
export function ExportDialog({ config, issues, store, onClose }: SlotProps & { onClose: () => void }) {
  const t = useT().exporter;
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => dialog.current?.showModal(), []);
  const { settings } = useAiSettings();
  const [dir, setDir] = useState<string | null>(null);
  // null until the route answers: the dialog then shows the folder field or the PF_EXPORT_DIR folder, never both.
  const [folder, setFolder] = useState<Folder | null>(null);
  const [busy, setBusy] = useState<What | 'folder' | null>(null);
  const [note, setNote] = useState<Note>(null);
  const abort = useRef<AbortController | null>(null);
  const last = useRef<HTMLButtonElement>(null);
  // An export turns its buttons off: focus goes to Cancel, which becomes Close again when it ends.
  useEffect(() => {
    if (busy && busy !== 'folder') last.current?.focus();
  }, [busy]);

  const readFolder = useCallback(async (signal?: AbortSignal): Promise<Folder> => {
    let next: Folder;
    try {
      const body = (await (await fetch('/api/export', { cache: 'no-store', signal })).json()) as {
        dir?: string;
        problem?: string;
        error?: string;
        fromEnv?: boolean;
      };
      next = { dir: body.dir ?? '', problem: body.problem ?? body.error ?? '', fromEnv: body.fromEnv === true };
    } catch {
      // Cancel stopped the read: the folder shown stays as it was.
      if (signal?.aborted) return { dir: '', problem: '', fromEnv: false };
      next = { dir: '', problem: messagesNow().exporter.unreachable, fromEnv: false };
    }
    setFolder(next);
    return next;
  }, []);
  useEffect(() => void readFolder(), [readFolder]);
  // The field starts with the saved folder once the settings are read.
  useEffect(() => {
    if (settings && dir === null) setDir(settings.exportDir);
  }, [settings, dir]);

  const saveFolder = async () => {
    if (busy || dir === null) return;
    setBusy('folder');
    const error = await saveAiSettings({ exportDir: (dir ?? '').trim() });
    await readFolder();
    // Shows the folder as saved (an empty field becomes the repo's export folder).
    if (!error) setDir(null);
    setBusy(null);
    setNote(error ? { ok: false, text: error } : { ok: true, text: messagesNow().exporter.folderSaved });
  };

  // Export always uses the saved site, so the draft is saved first: the same as "Save to site".
  const siteReady = issues.length === 0 && store.get().site === 'ok';
  // A typed folder is used only once saved: until then Export would write to the old one.
  const unsaved =
    folder !== null && !folder.fromEnv && dir !== null && settings !== null && dir.trim() !== settings.exportDir;
  const run = async (what: What) => {
    if (busy) return;
    setBusy(what);
    setNote({ ok: true, text: t.saving });
    // Made before the save, so Cancel during the save stops the export before it starts.
    abort.current = new AbortController();
    // The folder is checked again first: a refused folder must not cost the person a save over apps/site.
    if (what !== 'zip') {
      const { problem } = await readFolder(abort.current.signal);
      if (problem || abort.current.signal.aborted) {
        const text = abort.current.signal.aborted ? t.stopped : problem;
        abort.current = null;
        setBusy(null);
        return setNote({ ok: false, text });
      }
    }
    const saved = await saveToSite(config);
    if (saved.ok) store.saved(config, saved.config);
    if (!saved.ok || abort.current.signal.aborted) {
      abort.current = null;
      setBusy(null);
      return setNote({
        ok: false,
        text: saved.ok ? t.stoppedSaved : saved.message
      });
    }
    if (what !== 'readme') setNote({ ok: true, text: t.building });
    try {
      const res = await fetch('/api/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ what }),
        cache: 'no-store',
        signal: abort.current.signal
      });
      if (res.ok && what === 'zip') {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(await res.blob());
        link.download = 'portfolio-site.zip';
        link.click();
        URL.revokeObjectURL(link.href);
        setNote({ ok: true, text: t.zipped });
      } else {
        const body = (await res.json()) as { dir?: string; error?: string; kept?: string[] };
        // Files the person changed or put there are kept as they are, not replaced or deleted.
        const kept = body.kept?.length ? fill(t.kept, { list: body.kept.join(', ') }) : '';
        const said = body.error ? buildText(body.error, messagesNow()) : null;
        if (!res.ok)
          setNote(
            said
              ? // A {name} message already holds its detail; any other keeps it (the build's last lines) apart.
                { ok: false, text: said.text, detail: said.text.includes(said.detail) ? '' : said.detail }
              : { ok: false, text: body.error || t.unreachable }
          );
        else
          setNote({
            ok: true,
            text: fill(what === 'readme' ? t.readme : t.exported, { dir: body.dir ?? '', kept })
          });
      }
    } catch {
      setNote({ ok: false, text: abort.current.signal.aborted ? t.stopped : t.unreachable });
    }
    abort.current = null;
    setBusy(null);
    void readFolder();
  };

  const path = subPath(config.site.url);
  return (
    <dialog
      ref={dialog}
      className="pf-wizard pf-export"
      aria-labelledby="pf-export-title"
      onClose={onClose}
      // Escape does not close it while an export runs: Cancel stops it first.
      onCancel={(e) => busy && e.preventDefault()}
    >
      <form
        method="dialog"
        className="pf-form"
        // Enter in the folder field saves the folder; only Close or Escape closes the dialog.
        onSubmit={(e) => {
          e.preventDefault();
          if (folder && !folder.fromEnv) void saveFolder();
        }}
      >
        <h2 id="pf-export-title">{t.title}</h2>
        {folder === null ? null : folder.fromEnv ? (
          <div className="pf-field">
            <p>
              {t.folderIs} <code>{folder.dir}</code>
            </p>
            <p className="pf-field-hint">{t.fromEnv}</p>
            {folder.problem && (
              <p className="pf-field-error" role="alert">
                {folder.problem}
              </p>
            )}
          </div>
        ) : (
          <div className="pf-export-folder">
            <TextField
              label={t.folder}
              value={dir ?? ''}
              maxLength={500}
              hint={t.folderHint}
              error={folder.problem || undefined}
              onChange={setDir}
            />
            <button
              type="button"
              className="pf-button"
              aria-disabled={busy !== null || dir === null}
              onClick={saveFolder}
            >
              {t.saveFolder}
            </button>
          </div>
        )}
        <p className="pf-field-hint">
          {config.site.url
            ? fill(t.buildsFor, { url: config.site.url, under: path ? fill(t.under, { path }) : '' })
            : t.root}
        </p>
        {unsaved && <p className="pf-field-hint">{t.pressSave}</p>}
        <p className="pf-field-hint">{t.savesFirst}</p>
        {!siteReady && (
          <p className="pf-field-hint" role="alert">
            {issues.length ? t.fixFirst : t.notRead}
          </p>
        )}
        <div className="pf-actions">
          <button
            type="button"
            className="pf-button"
            data-primary
            disabled={!siteReady || busy !== null || !folder || !!folder.problem || unsaved}
            onClick={() => run('site')}
          >
            {t.export}
          </button>
          <button type="button" className="pf-button" disabled={!siteReady || busy !== null} onClick={() => run('zip')}>
            {t.zip}
          </button>
          <button
            type="button"
            className="pf-button"
            disabled={!siteReady || busy !== null || !folder || !!folder.problem || unsaved}
            onClick={() => run('readme')}
          >
            {t.readmeButton}
          </button>
          {busy && busy !== 'folder' ? (
            <button ref={last} type="button" className="pf-button" onClick={() => abort.current?.abort()}>
              {t.cancel}
            </button>
          ) : (
            <button ref={last} type="button" className="pf-button" onClick={() => dialog.current?.close()}>
              {t.close}
            </button>
          )}
        </div>
        <p className="pf-export-note" role="status" data-ok={note?.ok}>
          {note?.ok !== false && note?.text}
        </p>
        {note?.ok === false && (
          <p className="pf-export-note" role="alert" data-ok="false">
            <Said text={note.text} />
            {note.detail && (
              <>
                {'\n'}
                <span lang="en" dir="ltr">
                  {note.detail}
                </span>
              </>
            )}
          </p>
        )}
      </form>
      <PublishPanel
        config={config}
        store={store}
        ready={siteReady && busy === null && !!folder && !folder.problem && !unsaved}
      />
      <VercelPanel
        config={config}
        store={store}
        ready={siteReady && busy === null && !!folder && !folder.problem && !unsaved}
      />
    </dialog>
  );
}
