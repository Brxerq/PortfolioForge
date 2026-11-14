'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { TextField } from '@portfolioforge/ui';
import { saveAiSettings, useAiSettings } from '../lib/ai/client';
import { saveToSite } from '../lib/site-api';
import type { SlotProps } from './slots/types';
import './export-dialog.css';

type What = 'site' | 'zip' | 'readme';
type Note = { ok: boolean; text: string } | null;

const FAIL = 'The builder could not reach its export route. Run it on your own computer with pnpm dev:builder.';

const subPath = (url?: string) => {
  try {
    return url ? new URL(url).pathname.replace(/\/+$/, '') : '';
  } catch {
    return '';
  }
};

/** Export: saves the draft to the site, builds it and writes a folder that is a ready repo, or a zip of it. */
export function ExportDialog({ config, issues, store, onClose }: SlotProps & { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => dialog.current?.showModal(), []);
  const { settings } = useAiSettings();
  const [dir, setDir] = useState<string | null>(null);
  const [folder, setFolder] = useState({ dir: '', problem: '', fromEnv: false });
  const [busy, setBusy] = useState<What | 'folder' | null>(null);
  const [note, setNote] = useState<Note>(null);
  const abort = useRef<AbortController | null>(null);
  const last = useRef<HTMLButtonElement>(null);
  // An export turns its buttons off: focus goes to Cancel, which becomes Close again when it ends.
  useEffect(() => {
    if (busy && busy !== 'folder') last.current?.focus();
  }, [busy]);

  const readFolder = useCallback(async () => {
    try {
      const body = (await (await fetch('/api/export', { cache: 'no-store' })).json()) as {
        dir?: string;
        problem?: string;
        error?: string;
        fromEnv?: boolean;
      };
      setFolder({ dir: body.dir ?? '', problem: body.problem ?? body.error ?? '', fromEnv: body.fromEnv === true });
    } catch {
      setFolder({ dir: '', problem: FAIL, fromEnv: false });
    }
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
    setNote(error ? { ok: false, text: error } : { ok: true, text: 'Folder saved.' });
  };

  // Export always uses the saved site, so the draft is saved first: the same as "Save to site".
  const siteReady = issues.length === 0 && store.get().site === 'ok';
  // A typed folder is used only once saved: until then Export would write to the old one.
  const unsaved = !folder.fromEnv && dir !== null && settings !== null && dir.trim() !== settings.exportDir;
  const run = async (what: What) => {
    if (busy) return;
    setBusy(what);
    setNote({ ok: true, text: 'Saving to apps/site…' });
    // Made before the save, so Cancel during the save stops the export before it starts.
    abort.current = new AbortController();
    const saved = await saveToSite(config);
    if (saved.ok) store.saved(config, saved.config);
    if (!saved.ok || abort.current.signal.aborted) {
      abort.current = null;
      setBusy(null);
      return setNote({
        ok: false,
        text: saved.ok ? 'Export stopped. The draft was saved to apps/site.' : saved.message
      });
    }
    if (what !== 'readme') setNote({ ok: true, text: 'Building the site. This takes a minute or two…' });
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
        setNote({ ok: true, text: 'Zip downloaded. DEPLOY.md in it says how to put it online.' });
      } else {
        const body = (await res.json()) as { dir?: string; error?: string; kept?: string[] };
        // Files the person changed or put there are kept as they are, not replaced or deleted.
        const kept = body.kept?.length ? ` Kept your own version of: ${body.kept.join(', ')}.` : '';
        if (!res.ok) setNote({ ok: false, text: body.error ?? FAIL });
        else if (what === 'readme')
          setNote({
            ok: true,
            text: `GitHub README written to ${body.dir}. Upload it to a repo named after your GitHub user.${kept}`
          });
        else setNote({ ok: true, text: `Exported to ${body.dir}. DEPLOY.md in it says how to put it online.${kept}` });
      }
    } catch {
      setNote(abort.current.signal.aborted ? { ok: false, text: 'Export stopped.' } : { ok: false, text: FAIL });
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
          if (!folder.fromEnv) void saveFolder();
        }}
      >
        <h2 id="pf-export-title">Export</h2>
        {folder.fromEnv ? (
          <div className="pf-field">
            <p>
              Export folder: <code>{folder.dir}</code>
            </p>
            <p className="pf-field-hint">
              Set by PF_EXPORT_DIR when the builder started. Unset it to pick a folder here.
            </p>
            {folder.problem && (
              <p className="pf-field-error" role="alert">
                {folder.problem}
              </p>
            )}
          </div>
        ) : (
          <div className="pf-export-folder">
            <TextField
              label="Export folder"
              value={dir ?? ''}
              maxLength={500}
              hint="A full path on this computer. Empty: the export folder in this repo. It must be empty or hold an earlier export."
              error={folder.problem || undefined}
              onChange={setDir}
            />
            <button
              type="button"
              className="pf-button"
              aria-disabled={busy !== null || dir === null}
              onClick={saveFolder}
            >
              Save folder
            </button>
          </div>
        )}
        <p className="pf-field-hint">
          {config.site.url
            ? `Builds for ${config.site.url}${path ? `, under ${path}` : ''}.`
            : 'No web address in Site, so it builds for the root of a host.'}
        </p>
        {unsaved && <p className="pf-field-hint">Press Save folder to export there.</p>}
        {!siteReady && (
          <p className="pf-field-hint" role="alert">
            {issues.length
              ? 'Fix the problems first: Export saves to apps/site.'
              : 'The site in apps/site was not read, so Export is off. Press Load from site first.'}
          </p>
        )}
        <div className="pf-actions">
          <button
            type="button"
            className="pf-button"
            data-primary
            disabled={!siteReady || busy !== null || !!folder.problem || unsaved}
            onClick={() => run('site')}
          >
            Export
          </button>
          <button type="button" className="pf-button" disabled={!siteReady || busy !== null} onClick={() => run('zip')}>
            Download zip
          </button>
          <button
            type="button"
            className="pf-button"
            disabled={!siteReady || busy !== null || !!folder.problem || unsaved}
            onClick={() => run('readme')}
          >
            GitHub README
          </button>
          {busy && busy !== 'folder' ? (
            <button ref={last} type="button" className="pf-button" onClick={() => abort.current?.abort()}>
              Cancel
            </button>
          ) : (
            <button ref={last} type="button" className="pf-button" onClick={() => dialog.current?.close()}>
              Close
            </button>
          )}
        </div>
        <p className="pf-export-note" role="status" data-ok={note?.ok}>
          {note?.ok !== false && note?.text}
        </p>
        {note?.ok === false && (
          <p className="pf-export-note" role="alert" data-ok="false">
            {note.text}
          </p>
        )}
      </form>
    </dialog>
  );
}
