'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { fill, useT } from '../lib/i18n';
import { forUpload } from '../lib/image';
import { holdUploads, uploadImage } from '../lib/site-api';
import { useBuilder } from '../lib/store';
import './picture-field.css';

type Result = { added: number; failed: string[]; left: number };

/**
 * Many pictures into a list at once (a gallery, a strip, a project's own pictures), picked or dropped. Each file
 * goes through the same checks as one upload, with no crop; a file that fails is named and the others still go.
 * The pictures join the list in one change, so one Undo takes them all out. Each still needs its alt text.
 */
export function ManyPictures({ room, add }: { room: number; add: (pictures: { asset: string }[]) => void }) {
  const [, store] = useBuilder();
  const t = useT().picture;
  const id = useId();
  const [busy, setBusy] = useState<{ at: number; of: number } | null>(null);
  const [over, setOver] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  // The batch ends after other edits may have drawn the list again: it adds to the newest list.
  const latest = useRef(add);
  useEffect(() => {
    latest.current = add;
  });
  // Gone from the form: a batch that ends now must not write the old list `add` holds over newer edits.
  useEffect(
    () => () => {
      latest.current = () => {};
    },
    []
  );

  // One upload from the first file until the pictures join the draft, so "Save to site" never deletes them on the way.
  const send = (files: File[]) => holdUploads(() => sendAll(files));
  const sendAll = async (files: File[]) => {
    if (!files.length) return;
    const take = files.slice(0, room);
    const added: { asset: string }[] = [];
    const failed: string[] = [];
    setResult(null);
    for (const [i, file] of take.entries()) {
      setBusy({ at: i + 1, of: take.length });
      try {
        const sent = await uploadImage(await forUpload(file));
        if (!sent.ok) throw new Error(sent.message);
        const { path, width, height, bytes } = sent.upload;
        const asset = path.replace(/^uploads\//, '').replace(/\.\w+$/, '');
        // The same picture twice keeps the words already written for it.
        const known = store.get().history.config.assets[asset];
        store.stage(asset, known ?? { path, width, height, bytes, alt: '', decorative: false });
        added.push({ asset });
      } catch (e) {
        failed.push(`${file.name}: ${e instanceof Error ? e.message : t.notAdded}`);
      }
    }
    if (added.length) latest.current(added);
    setBusy(null);
    setResult({ added: added.length, failed, left: files.length - take.length });
  };

  return (
    <div
      className="pf-many"
      data-over={over || undefined}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        if (!busy) void send([...e.dataTransfer.files]);
      }}
    >
      <label className="pf-button" htmlFor={id} aria-disabled={!!busy}>
        {busy ? fill(t.addingMany, { at: busy.at, of: busy.of }) : t.uploadMany}
      </label>
      <input
        id={id}
        className="pf-visually-hidden"
        type="file"
        multiple
        accept="image/png,image/jpeg,image/webp,image/gif"
        disabled={!!busy}
        onChange={(e) => {
          const files = [...(e.target.files ?? [])];
          e.target.value = '';
          void send(files);
        }}
      />
      <p className="pf-many-hint">{t.dropMany}</p>
      <div role="status">
        {result && result.added > 0 && <p>{fill(t.addedMany, { count: result.added })}</p>}
        {result && result.left > 0 && <p>{fill(t.listFull, { count: result.left })}</p>}
      </div>
      {result && result.failed.length > 0 && (
        <div className="pf-field-error" role="alert">
          <p>{t.notAddedMany}</p>
          <ul>
            {result.failed.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
