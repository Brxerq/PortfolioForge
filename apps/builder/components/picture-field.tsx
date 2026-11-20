'use client';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { BUILTIN_GROUPS, BUILTIN_LABELS, BUILTINS, builtinSvg } from '@portfolioforge/engine';
import { CheckField, TextField } from '@portfolioforge/ui';
import { colorsNow, downloadSvg } from '../lib/download-svg';
import { fill, messagesNow, useT } from '../lib/i18n';
import { canCrop, forUpload, LIMITS, type Limits } from '../lib/image';
import { defaultRatio, type Crop } from '../lib/image-crop';
import { uploadImage } from '../lib/site-api';
import { useBuilder } from '../lib/store';
import { CropDialog } from './crop-dialog';
import { Hint } from './said';
import './picture-field.css';

const words = (id: string) => BUILTIN_LABELS[id] ?? id.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase());

type Found = { type: string; data: string; width: number; height: number };

/** Asks the builder's server for a site's own icon. Nothing is saved yet. */
async function getLogo(domain: string): Promise<{ ok: true; found: Found } | { ok: false; message: string }> {
  try {
    const res = await fetch('/api/logo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ domain }),
      cache: 'no-store'
    });
    const body = (await res.json()) as Found & { error?: string };
    if (res.ok) return { ok: true, found: body };
    const none = [404, 422, 502].includes(res.status);
    const t = messagesNow().picture;
    return { ok: false, message: `${body.error ?? t.noLogo}.${none ? t.pickBuiltin : ''}` };
  } catch {
    return { ok: false, message: messagesNow().picture.logoOffline };
  }
}

/**
 * An upload's name in the list: its alt text; a decorative one by the field it is in ("Favicon (decorative)"),
 * or as a decorative picture elsewhere; the id's start keeps two apart.
 */
export function uploadName(meta: { alt: string; decorative: boolean } | undefined, field: string, id: string) {
  if (meta?.alt.trim()) return meta.alt;
  const t = messagesNow().picture;
  if (meta?.decorative) return field ? fill(t.decorativeIn, { field }) : fill(t.decorative, { id: id.slice(0, 6) });
  return fill(t.noDescription, { id: id.slice(0, 6) });
}

/** Choose a built-in picture, reuse an upload, or upload a new one. An upload needs alt text or "Decorative". */
export function PictureField({
  label,
  value,
  required,
  uploadsOnly = false,
  limits,
  logo = false,
  name,
  onChange,
  children
}: {
  label: string;
  value: { asset: string } | undefined;
  required: boolean;
  /** Hide the built-in pictures, for files the browser loads by itself (site icon, social image). */
  uploadsOnly?: boolean;
  /** Size and format, for files other programs read: a tab icon is a small PNG, a share image a JPEG. */
  limits?: Limits;
  /** Offer "Get logo": a company's own icon from its website (logo fields of section items). */
  logo?: boolean;
  /** The config key, which picks the crop's first shape (square for an avatar, wide for a cover). */
  name?: string;
  onChange: (v: unknown) => void;
  /** Shown right under the list, before the upload button (the hero's scene thumbnails). */
  children?: ReactNode;
}) {
  const [snap, store] = useBuilder();
  const all = useT();
  const t = all.picture;
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);
  const [fresh, setFresh] = useState('');
  // A picked picture waits here for the crop step.
  const [picked, setPicked] = useState<File | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const fileId = useId();
  const [domain, setDomain] = useState('');
  const [found, setFound] = useState<Found | null>(null);
  const [logoAlt, setLogoAlt] = useState('');
  const [logoDecorative, setLogoDecorative] = useState(false);
  const [logoNote, setLogoNote] = useState('');
  const [looking, setLooking] = useState(false);
  // The path of an upload whose file is gone from apps/site/public (its picture did not load).
  const [gone, setGone] = useState('');
  const getButton = useRef<HTMLButtonElement>(null);
  // An upload ends after other edits (another item's logo, say): it must use the newest onChange, whose list
  // has those edits, or it writes back the list as it was when the upload started.
  const latest = useRef(onChange);
  latest.current = onChange;
  const assets = snap.history.config.assets;
  const current = value?.asset ?? '';
  const meta = assets[current];
  // A built-in picture the engine knows: it can be saved as a file.
  const id = current.replace(/^builtin:/, '');
  const builtin = id !== current && id in BUILTINS ? id : '';
  const Preview = BUILTINS[builtin];
  const offered = BUILTIN_GROUPS.some((group) => group.ids.includes(builtin));

  // After an upload the next job is the alt text, so the cursor goes there.
  useEffect(() => {
    if (fresh && fresh === current) box.current?.querySelector<HTMLInputElement>('.pf-picture-meta input')?.focus();
  }, [fresh, current]);

  // A logo was found: its alt text comes next, unless the person went on to another field meanwhile.
  useEffect(() => {
    const here = !document.activeElement || document.activeElement === document.body;
    if (found && (here || box.current?.contains(document.activeElement)))
      box.current?.querySelector<HTMLInputElement>('.pf-logo .pf-picture-meta input')?.focus();
  }, [found]);

  /** `words`: alt text already written for it (a logo is accepted only with them). */
  const upload = async (file: File | undefined, words?: { alt: string; decorative: boolean }, crop?: Crop) => {
    if (!file) return false;
    setBusy(true);
    setProblem('');
    try {
      const sent = await uploadImage(await forUpload(file, limits, crop));
      if (!sent.ok) throw new Error(sent.message);
      const { path, width, height, bytes } = sent.upload;
      const id = path.replace(/^uploads\//, '').replace(/\.\w+$/, '');
      // The same picture twice keeps the words already written for it.
      const known = store.get().history.config.assets[id];
      store.stage(id, { ...(known ?? { path, width, height, bytes, alt: '', decorative: false }), ...words });
      latest.current({ asset: id });
      if (!words) setFresh(id);
      return true;
    } catch (e) {
      setProblem(e instanceof Error ? e.message : t.notAdded);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const look = async () => {
    setLooking(true);
    setLogoNote('');
    setFound(null);
    const got = await getLogo(domain);
    setLooking(false);
    if (got.ok) {
      setFound(got.found);
      setLogoAlt('');
      setLogoDecorative(false);
    } else setLogoNote(got.message);
  };

  const acceptLogo = async () => {
    if (!found) return;
    const bytes = Uint8Array.from(atob(found.data), (c) => c.charCodeAt(0));
    const file = new File([bytes], `logo.${found.type.split('/')[1]!.replace('+xml', '')}`, { type: found.type });
    if (await upload(file, { alt: logoAlt.trim(), decorative: logoDecorative })) closeFound();
  };
  const closeFound = () => {
    setFound(null);
    getButton.current?.focus();
  };
  const logoReady = logoAlt.trim() !== '' || logoDecorative;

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
          {(!required || uploadsOnly) && <option value="">{all.none}</option>}
          {!uploadsOnly && builtin && !offered && <option value={current}>{words(builtin)}</option>}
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
              {fill(t.upload, { name: uploadName(assets[id], id === current ? label : '', id) })}
            </option>
          ))}
        </select>
      </label>
      {!uploadsOnly && Preview && (
        <div className="pf-picture-preview">
          <Preview label="" />
        </div>
      )}
      {children}
      <div className="pf-upload">
        <label className="pf-button" htmlFor={fileId} aria-disabled={busy}>
          {busy ? t.adding : t.uploadPicture}
        </label>
        <input
          id={fileId}
          className="pf-visually-hidden"
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
          disabled={busy}
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            // A GIF goes as it is, so an animation keeps its frames: no crop.
            if (file)
              void canCrop(file).then(
                (yes) => (yes ? setPicked(file) : void upload(file)),
                () => setProblem(t.notAdded)
              );
          }}
        />
      </div>
      {picked && (
        <CropDialog
          file={picked}
          ratio={defaultRatio(name)}
          maxSide={(limits ?? LIMITS).maxSide}
          onDone={(crop) => {
            setPicked(null);
            void upload(picked, undefined, crop ?? undefined);
          }}
          onCancel={() => setPicked(null)}
        />
      )}
      {logo && (
        <div className="pf-logo" role="group" aria-label={fill(t.fromSite, { label })}>
          {/* Enter in the domain runs Get logo; a <form> cannot be used here, the editor may sit in one. */}
          <div
            className="pf-logo-domain"
            onKeyDown={(e) => {
              if (e.key !== 'Enter' || looking || !domain.trim()) return;
              e.preventDefault();
              void look();
            }}
          >
            <TextField
              label={t.domain}
              dir="ltr"
              hint={<Hint text={t.domainHint} />}
              value={domain}
              onChange={setDomain}
            />
          </div>
          <button
            ref={getButton}
            type="button"
            className="pf-button"
            disabled={looking || !domain.trim()}
            onClick={() => void look()}
          >
            {looking ? t.looking : t.getLogo}
          </button>
          {found && (
            <div className="pf-picture-meta">
              <img
                src={`data:${found.type};base64,${found.data}`}
                alt={t.logoFound}
                width={64}
                height={Math.max(1, Math.round((64 * found.height) / found.width))}
              />
              <TextField label={t.logoAlt} hint={t.logoAltHint} value={logoAlt} onChange={setLogoAlt} />
              <CheckField label={t.decorativeLogo} checked={logoDecorative} onChange={setLogoDecorative} />
              <div className="pf-logo-actions">
                <button
                  type="button"
                  className="pf-button"
                  disabled={!logoReady || busy}
                  onClick={() => void acceptLogo()}
                >
                  {busy ? t.adding : t.useLogo}
                </button>
                <button type="button" className="pf-button" onClick={closeFound}>
                  {t.discard}
                </button>
              </div>
            </div>
          )}
          {/* Always in the page, so screen readers announce what is written into it. */}
          <p className="pf-field-error" role="alert">
            {logoNote}
          </p>
        </div>
      )}
      {builtin && (
        <div className="pf-upload">
          <button
            type="button"
            className="pf-button"
            aria-label={fill(all.design.downloadSvgOf, { name: words(builtin) })}
            onClick={() => downloadSvg(builtin, builtinSvg(builtin, colorsNow(snap.history.config), words(builtin)))}
          >
            {all.design.downloadSvg}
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
          {gone === meta.path ? (
            <p className="pf-field-error" role="alert">
              {fill(all.bar.missingFiles, { list: label })}
            </p>
          ) : (
            <img
              src={`/${meta.path}`}
              alt=""
              width={64}
              height={Math.max(1, Math.round((64 * meta.height) / meta.width))}
              onError={() => setGone(meta.path)}
            />
          )}
          {/* A decorative picture is skipped by screen readers: it needs no words. */}
          {!meta.decorative && (
            <TextField
              label={t.alt}
              hint={t.altHint}
              value={meta.alt}
              error={altError}
              onChange={(alt) => patch('alt', { alt })}
            />
          )}
          <CheckField
            label={t.decorativeBox}
            checked={meta.decorative === true}
            onChange={(decorative) => patch('decorative', { decorative })}
          />
        </div>
      )}
    </div>
  );
}
