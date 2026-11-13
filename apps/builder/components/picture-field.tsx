'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { BUILTIN_GROUPS, BUILTINS, builtinSvg } from '@portfolioforge/engine';
import { CheckField, TextField } from '@portfolioforge/ui';
import { colorsNow, downloadSvg } from '../lib/download-svg';
import { forUpload, type Limits } from '../lib/image';
import { uploadImage } from '../lib/site-api';
import { useBuilder } from '../lib/store';

const words = (id: string) => id.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase());

/** Choose a built-in picture, reuse an upload, or upload a new one. An upload needs alt text or "Decorative". */
export function PictureField({
  label,
  value,
  required,
  uploadsOnly = false,
  limits,
  onChange
}: {
  label: string;
  value: { asset: string } | undefined;
  required: boolean;
  /** Hide the built-in pictures, for files the browser loads by itself (site icon, social image). */
  uploadsOnly?: boolean;
  /** Size and format, for files other programs read: a tab icon is a small PNG, a share image a JPEG. */
  limits?: Limits;
  onChange: (v: unknown) => void;
}) {
  const [snap, store] = useBuilder();
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);
  const [fresh, setFresh] = useState('');
  const box = useRef<HTMLDivElement>(null);
  const fileId = useId();
  const assets = snap.history.config.assets;
  const current = value?.asset ?? '';
  const meta = assets[current];
  // A built-in picture the engine knows: it can be saved as a file.
  const id = current.replace(/^builtin:/, '');
  const builtin = id !== current && id in BUILTINS ? id : '';

  // After an upload the next job is the alt text, so the cursor goes there.
  useEffect(() => {
    if (fresh && fresh === current) box.current?.querySelector<HTMLInputElement>('.pf-picture-meta input')?.focus();
  }, [fresh, current]);

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setProblem('');
    try {
      const sent = await uploadImage(await forUpload(file, limits));
      if (!sent.ok) throw new Error(sent.message);
      const { path, width, height, bytes } = sent.upload;
      const id = path.replace(/^uploads\//, '').replace(/\.\w+$/, '');
      // The same picture twice keeps the words already written for it.
      store.stage(id, assets[id] ?? { path, width, height, bytes, alt: '', decorative: false });
      onChange({ asset: id });
      setFresh(id);
    } catch (e) {
      setProblem(e instanceof Error ? e.message : 'The picture could not be added');
    } finally {
      setBusy(false);
    }
  };

  const patch = (key: string, change: { alt?: string; decorative?: boolean }) =>
    store.change(`asset-${key}-${current}`, (c) => ({
      ...c,
      assets: { ...c.assets, [current]: { ...c.assets[current]!, ...change } }
    }));

  const uploads = Object.keys(assets);
  const altError = snap.issues.find((i) => i.path === `assets.${current}.alt`)?.message;

  return (
    <div className="pf-field pf-picture" ref={box}>
      <label>
        {label}
        <select
          className="pf-select"
          value={current}
          onChange={(e) => onChange(e.target.value ? { asset: e.target.value } : undefined)}
        >
          {(!required || uploadsOnly) && <option value="">None</option>}
          {(uploadsOnly ? [] : BUILTIN_GROUPS).map((group) => (
            <optgroup key={group.label} label={group.label}>
              {group.ids.map((id) => (
                <option key={id} value={`builtin:${id}`}>
                  {words(id)}
                </option>
              ))}
            </optgroup>
          ))}
          {uploads.map((id) => (
            <option key={id} value={id}>
              Upload: {assets[id]?.alt || id}
            </option>
          ))}
        </select>
      </label>
      <div className="pf-upload">
        <label className="pf-button" htmlFor={fileId} aria-disabled={busy}>
          {busy ? 'Adding…' : 'Upload a picture'}
        </label>
        <input
          id={fileId}
          className="pf-visually-hidden"
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
          disabled={busy}
          onChange={(e) => {
            void upload(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
      </div>
      {builtin && (
        <div className="pf-upload">
          <button
            type="button"
            className="pf-button"
            aria-label={`Download SVG: ${words(builtin)}`}
            onClick={() => downloadSvg(builtin, builtinSvg(builtin, colorsNow(snap.history.config), words(builtin)))}
          >
            Download SVG
          </button>
        </div>
      )}
      {problem && (
        <p className="pf-field-error" role="alert">
          {problem}
        </p>
      )}
      {meta && (
        <div className="pf-picture-meta">
          <img
            src={`/${meta.path}`}
            alt=""
            width={64}
            height={Math.max(1, Math.round((64 * meta.height) / meta.width))}
          />
          <TextField
            label="Alt text"
            hint="Say what the picture shows."
            value={meta.alt}
            error={altError}
            onChange={(alt) => patch('alt', { alt })}
          />
          <CheckField
            label="Decorative"
            checked={meta.decorative === true}
            onChange={(decorative) => patch('decorative', { decorative })}
          />
        </div>
      )}
    </div>
  );
}
