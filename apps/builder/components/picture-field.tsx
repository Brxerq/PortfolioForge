'use client';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { BUILTIN_GROUPS, BUILTIN_LABELS, BUILTINS, builtinSvg } from '@portfolioforge/engine';
import { CheckField, TextField } from '@portfolioforge/ui';
import { colorsNow, downloadSvg } from '../lib/download-svg';
import { fill, messagesNow, useT } from '../lib/i18n';
import { canCrop, forUpload, LIMITS, type Limits } from '../lib/image';
import { defaultRatio, type Crop } from '../lib/image-crop';
import { uploadImage, uploadVideo } from '../lib/site-api';
import { isVideoFile, readVideo, videoWarning } from '../lib/video';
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

type Shots = { desktop?: Found; phone?: Found };
type Which = 'desktop' | 'phone';
type Words = { alt: string; decorative: boolean };
const NO_WORDS: Record<Which, Words> = {
  desktop: { alt: '', decorative: false },
  phone: { alt: '', decorative: false }
};

/** Asks the builder's server to open a project's live link and take two pictures. Nothing is saved yet. */
async function getShots(
  link: string,
  signal: AbortSignal
): Promise<{ ok: true; shots: Shots } | { ok: false; message: string }> {
  const t = messagesNow().picture;
  try {
    const res = await fetch('/api/screenshot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ link }),
      cache: 'no-store',
      signal
    });
    const body = (await res.json()) as Shots & { error?: string };
    if (res.ok) return { ok: true, shots: body };
    // Each refusal in the builder's language; the server's English reason is for its log only.
    const say: Record<number, string> = {
      400: t.shotBadLink,
      422: t.shotNotPublic,
      499: '',
      502: t.shotFailed,
      503: t.noBrowser,
      504: t.shotSlow
    };
    return { ok: false, message: say[res.status] ?? (body.error ? `${body.error}.` : t.shotOffline) };
  } catch {
    return { ok: false, message: signal.aborted ? '' : t.shotOffline };
  }
}

const fileOf = (found: Found, name: string) =>
  new File([Uint8Array.from(atob(found.data), (c) => c.charCodeAt(0))], `${name}.jpg`, { type: found.type });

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
  shot,
  video = false,
  player = false,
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
  /** Offer "Get screenshot" (a project's cover): the phone picture goes to the item's gallery while it has room. */
  shot?: { galleryRoom: boolean; addToGallery: (v: { asset: string }) => void };
  /** Also take a short MP4 video (a gallery picture, a project's cover or its pictures). */
  video?: boolean;
  /** The video section's own video: a player the visitor starts, so it always needs words and is never decorative. */
  player?: boolean;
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
  const [link, setLink] = useState('');
  const [shots, setShots] = useState<Shots | null>(null);
  const [shotWords, setShotWords] = useState(NO_WORDS);
  const [shotNote, setShotNote] = useState('');
  const [shooting, setShooting] = useState<AbortController | null>(null);
  const [shotCrop, setShotCrop] = useState<{ which: Which; file: File } | null>(null);
  const shotButton = useRef<HTMLButtonElement>(null);
  // An upload ends after other edits may have drawn the form again: it calls the newest onChange, not the
  // one from the click (two uploads in a row would otherwise undo each other).
  const latest = useRef({ onChange, shot });
  useEffect(() => {
    latest.current = { onChange, shot };
  });
  // Gone from the form: an upload that ends now must not write the old content its onChange holds over newer
  // edits. The picture stays staged and joins the next change.
  useEffect(
    () => () => {
      latest.current = { onChange: () => {}, shot: undefined };
    },
    []
  );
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

  /**
   * `words`: alt text already written for it (a logo or a screenshot is accepted only with them).
   * `toGallery`: add it to the item's gallery instead of setting this field.
   */
  const upload = async (file: File | undefined, words?: Words, crop?: Crop, toGallery = false) => {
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
      const { onChange: set, shot: now } = latest.current;
      if (toGallery) now?.addToGallery({ asset: id });
      else set({ asset: id });
      if (!words) setFresh(id);
      return true;
    } catch (e) {
      setProblem(e instanceof Error ? e.message : t.notAdded);
      return false;
    } finally {
      setBusy(false);
    }
  };

  /** A video goes as sent, with its location boxes blanked, with a picture of its first moment as its poster. No crop. */
  const sendVideo = async (file: File) => {
    setBusy(true);
    setProblem('');
    try {
      const read = await readVideo(file).catch(() => null);
      if (!read) throw new Error(t.notVideo);
      const still = await uploadImage(read.poster);
      if (!still.ok) throw new Error(still.message);
      const sent = await uploadVideo(file);
      if (!sent.ok) throw new Error(sent.message);
      const idOf = (path: string) => path.replace(/^uploads\//, '').replace(/\.\w+$/, '');
      const poster = idOf(still.upload.path);
      // The poster stands in for the video: its words are the video's, so it is decorative itself.
      const { path, width, height, bytes } = still.upload;
      store.stage(poster, { path, width, height, bytes, alt: '', decorative: true });
      const id = idOf(sent.upload.path);
      const known = store.get().history.config.assets[id];
      store.stage(id, {
        ...(known ?? { alt: '', decorative: false }),
        // The player is never decorative (its box is hidden), so a copy marked so elsewhere asks for words here.
        ...(player && { decorative: false }),
        path: sent.upload.path,
        width: read.width,
        height: read.height,
        bytes: sent.upload.bytes,
        poster
      });
      latest.current.onChange({ asset: id });
      setFresh(id);
    } catch (e) {
      setProblem(e instanceof Error ? e.message : t.notAdded);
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

  const takeShots = async () => {
    const stop = new AbortController();
    setShooting(stop);
    setShotNote('');
    setShots(null);
    const got = await getShots(link, stop.signal);
    setShooting(null);
    if (got.ok) {
      setShots(got.shots);
      setShotWords(NO_WORDS);
    } else setShotNote(got.message);
  };
  const closeShots = () => {
    setShots(null);
    shotButton.current?.focus();
  };
  const saveShot = async (which: Which, crop: Crop | undefined, file: File) => {
    const words = shotWords[which];
    if (!(await upload(file, { alt: words.alt.trim(), decorative: words.decorative }, crop, which === 'phone'))) return;
    setShots((s) => {
      const left = { ...s, [which]: undefined };
      return left.desktop || left.phone ? left : null;
    });
    // The button that was pressed is gone: the cursor goes back to Get screenshot.
    shotButton.current?.focus();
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
          {busy ? t.adding : video ? t.uploadPictureOrVideo : t.uploadPicture}
        </label>
        <input
          id={fileId}
          className="pf-visually-hidden"
          type="file"
          accept={`image/png,image/jpeg,image/webp,image/gif,image/svg+xml${video ? ',video/mp4' : ''}`}
          disabled={busy}
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file && video && isVideoFile(file)) return void sendVideo(file);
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
      {shot && (
        <div className="pf-logo" role="group" aria-label={fill(t.fromLink, { label })}>
          <div
            className="pf-logo-domain"
            onKeyDown={(e) => {
              if (e.key !== 'Enter' || shooting || !link.trim()) return;
              e.preventDefault();
              void takeShots();
            }}
          >
            <TextField label={t.liveLink} dir="ltr" value={link} onChange={setLink} />
          </div>
          <div className="pf-logo-actions">
            <button
              ref={shotButton}
              type="button"
              className="pf-button"
              disabled={!!shooting || !link.trim()}
              onClick={() => void takeShots()}
            >
              {shooting ? t.shooting : t.getShot}
            </button>
            {shooting && (
              <button type="button" className="pf-button" onClick={() => shooting.abort()}>
                {t.cancel}
              </button>
            )}
          </div>
          <p className="pf-field-hint">{t.shotPrivacy}</p>
          {shots &&
            (['desktop', 'phone'] as const).map((which) => {
              const found = shots[which];
              if (!found) return null;
              const words = shotWords[which];
              const set = (change: Partial<Words>) =>
                setShotWords((w) => ({ ...w, [which]: { ...w[which], ...change } }));
              const name = which === 'desktop' ? t.shotDesktop : t.shotPhone;
              const full = which === 'phone' && !shot.galleryRoom;
              return (
                <div key={which} className="pf-picture-meta" role="group" aria-label={name}>
                  <img
                    src={`data:${found.type};base64,${found.data}`}
                    alt={name}
                    width={which === 'desktop' ? 160 : 64}
                    height={Math.round(((which === 'desktop' ? 160 : 64) * found.height) / found.width)}
                  />
                  <TextField label={t.alt} hint={t.shotAltHint} value={words.alt} onChange={(alt) => set({ alt })} />
                  <CheckField
                    label={t.decorativeBox}
                    checked={words.decorative}
                    onChange={(decorative) => set({ decorative })}
                  />
                  {full ? (
                    <p className="pf-field-hint">{t.galleryFull}</p>
                  ) : (
                    <button
                      type="button"
                      className="pf-button"
                      disabled={(!words.alt.trim() && !words.decorative) || busy}
                      onClick={() => setShotCrop({ which, file: fileOf(found, `screenshot-${which}`) })}
                    >
                      {busy ? t.adding : which === 'desktop' ? t.useAsCover : t.addToGallery}
                    </button>
                  )}
                </div>
              );
            })}
          {shots && (
            <button type="button" className="pf-button" onClick={closeShots}>
              {t.discard}
            </button>
          )}
          <p className="pf-field-error" role="alert">
            {shotNote}
          </p>
        </div>
      )}
      {shotCrop && (
        <CropDialog
          file={shotCrop.file}
          ratio={defaultRatio(shotCrop.which === 'desktop' ? 'cover' : 'gallery')}
          maxSide={LIMITS.maxSide}
          onDone={(crop) => {
            setShotCrop(null);
            void saveShot(shotCrop.which, crop ?? undefined, shotCrop.file);
          }}
          onCancel={() => setShotCrop(null)}
        />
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
              src={`/${meta.poster ? (assets[meta.poster]?.path ?? meta.path) : meta.path}`}
              alt=""
              width={64}
              height={Math.max(1, Math.round((64 * meta.height) / meta.width))}
              onError={() => setGone(meta.path)}
            />
          )}
          {videoWarning(meta.bytes) && (
            <p className="pf-field-error" role="status">
              {fill(videoWarning(meta.bytes) === 'big' ? t.videoBig : t.videoTooBig, {
                size: Math.round(meta.bytes / 1024 / 1024)
              })}
            </p>
          )}
          {/* A decorative picture is skipped by screen readers: it needs no words. */}
          {(!meta.decorative || player) && (
            <TextField
              label={t.alt}
              hint={player ? t.videoAltHint : t.altHint}
              value={meta.alt}
              error={altError}
              onChange={(alt) => patch('alt', player ? { alt, decorative: false } : { alt })}
            />
          )}
          {!player && (
            <CheckField
              label={t.decorativeBox}
              checked={meta.decorative === true}
              onChange={(decorative) => patch('decorative', { decorative })}
            />
          )}
        </div>
      )}
    </div>
  );
}
