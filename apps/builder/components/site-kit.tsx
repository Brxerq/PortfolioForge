'use client';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { BUILTINS, builtinSvg } from '@portfolioforge/engine';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { askServer, useAiSettings } from '../lib/ai/client';
import { colorsNow } from '../lib/download-svg';
import { askSvg, SIZE, type Kind } from '../lib/site-kit/ai';
import { colors, savePicture, svgToImage } from '../lib/site-kit/draw';
import {
  FAVICON_SHAPES,
  FAVICON_SIZE,
  faviconSvg,
  SHARE,
  SHARE_TEMPLATES,
  shareSvg,
  type FaviconShape,
  type ShareTemplate
} from '../lib/site-kit/templates';
import { warnings } from '../lib/site-kit/warnings';
import { SendButton } from './ai-connect';
import type { SlotProps } from './slots/types';
import './site-kit.css';

/** `at` makes each note new, so the same text twice is read out twice. */
type Note = { ok: boolean; text: string; at?: number } | null;
type Field = 'favicon' | 'ogImage';
type Save = (field: Field, blob: Blob, alt: string, design: string) => Promise<boolean>;

const svgUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

/** The profile photo for a share image: an upload, or a built-in picture in the current colours. */
function photoSrc(config: PortfolioConfig) {
  const id = config.profile.avatar?.asset;
  if (!id) return null;
  const meta = config.assets[id];
  if (meta) return `/${meta.path}`;
  const builtin = id.replace(/^builtin:/, '');
  return builtin in BUILTINS ? svgUrl(builtinSvg(builtin, colorsNow(config), config.profile.name)) : null;
}

const host = (url?: string) => {
  try {
    return url ? new URL(url).host : '';
  } catch {
    return '';
  }
};

/** Favicon and share image designs, "Make with AI", a link card preview and warnings, under the Site form. */
export function SiteKit({ config, store }: SlotProps) {
  const id = useId();
  const [note, setNoteNow] = useState<Note>(null);
  const setNote = (n: Note) => setNoteNow(n && { ...n, at: performance.now() });
  const [busy, setBusy] = useState(false);
  // Which design made the picture each field holds now, by its upload.
  const [picked, setPicked] = useState<Partial<Record<Field, { design: string; asset: string }>>>({});
  // The palette is read in the browser only, and again when the device turns light or dark ("Follow the device").
  const [c, setC] = useState<ReturnType<typeof colors> | null>(null);
  useEffect(() => {
    const read = () => setC(colors(config));
    read();
    const media = matchMedia('(prefers-color-scheme: dark)');
    media.addEventListener('change', read);
    return () => media.removeEventListener('change', read);
  }, [config]);
  const photo = photoSrc(config);
  const save: Save = async (field, blob, alt, design) => {
    setBusy(true);
    setNote(null);
    const r = await savePicture(store, config, field, blob, alt);
    setBusy(false);
    if (r.ok) setPicked((p) => ({ ...p, [field]: { design, asset: r.id } }));
    setNote(
      r.ok
        ? { ok: true, text: field === 'favicon' ? 'Set as the site icon.' : 'Set as the share image.' }
        : { ok: false, text: r.message }
    );
    return r.ok;
  };
  const isPicked = (field: Field, design: string) =>
    picked[field]?.design === design && picked[field]?.asset === config.site[field]?.asset;
  const draw = async (field: Field, design: string, make: () => Promise<Blob>, alt: string) => {
    if (busy) return;
    // Busy before drawing, so a second press cannot start a second upload and Undo step.
    setBusy(true);
    try {
      await save(field, await make(), alt, design);
    } catch (e) {
      setBusy(false);
      setNote({ ok: false, text: e instanceof Error ? e.message : 'The picture could not be drawn' });
    }
  };
  const shareAlt = `${config.profile.name}: ${config.profile.headline}`.slice(0, 300);
  const found = warnings(config.site);

  return (
    <section className="pf-site-kit" aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`}>Search and share</h3>
      {found.length > 0 && (
        <ul className="pf-site-kit-warnings" aria-label="Warnings">
          {found.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      )}

      <h4>Site icon</h4>
      <div className="pf-site-kit-picks" role="group" aria-label="Site icon designs">
        {c &&
          (Object.keys(FAVICON_SHAPES) as FaviconShape[]).map((shape) => {
            const svg = faviconSvg(shape, config.profile.name, c);
            return (
              <button
                key={shape}
                type="button"
                className="pf-site-kit-pick"
                aria-disabled={busy}
                aria-label={`Use the ${FAVICON_SHAPES[shape].label.toLowerCase()} site icon`}
                aria-pressed={isPicked('favicon', shape)}
                onClick={() => draw('favicon', shape, () => svgToImage(svg, FAVICON_SIZE, FAVICON_SIZE), '')}
              >
                <img src={svgUrl(svg)} alt="" width={48} height={48} />
                <span>{FAVICON_SHAPES[shape].label}</span>
              </button>
            );
          })}
      </div>
      {c && <MakeWithAi kind="favicon" config={config} save={save} busy={busy} />}

      <h4>Share image</h4>
      <div className="pf-site-kit-picks" role="group" aria-label="Share image designs">
        {c &&
          (Object.keys(SHARE_TEMPLATES) as ShareTemplate[]).map((t) => {
            const { svg, photo: slot } = shareSvg(t, config, c, !!photo);
            return (
              <button
                key={t}
                type="button"
                className="pf-site-kit-pick"
                aria-disabled={busy}
                aria-label={`Use the ${SHARE_TEMPLATES[t].label.toLowerCase()} share image`}
                aria-pressed={isPicked('ogImage', t)}
                onClick={() =>
                  draw(
                    'ogImage',
                    t,
                    () =>
                      svgToImage(svg, SHARE.width, SHARE.height, {
                        type: 'image/jpeg',
                        photo: photo && slot ? { src: photo, slot } : undefined
                      }),
                    shareAlt
                  )
                }
              >
                <img src={svgUrl(svg)} alt="" width={120} height={63} />
                <span>{SHARE_TEMPLATES[t].label}</span>
              </button>
            );
          })}
      </div>
      {c && <MakeWithAi kind="share" config={config} save={save} busy={busy} />}
      <p className="pf-field-hint">
        {photo ? 'The photo is drawn in when you pick a design.' : 'Add a photo in Profile to put it in the design.'} To
        use your own picture, upload it in the fields above.
      </p>
      <p className={note?.ok === false ? 'pf-field-error' : 'pf-field-hint'} aria-live="polite">
        {note && <span key={note.at}>{note.text}</span>}
      </p>

      <LinkCards config={config} />
    </section>
  );
}

/** A link to the site as a social app shows it: a large card and a small one, from the site's own words. */
function LinkCards({ config }: { config: PortfolioConfig }) {
  const { site } = config;
  const meta = site.ogImage && config.assets[site.ogImage.asset];
  const where = host(site.url) || 'No site address';
  const image = meta ? <img src={`/${meta.path}`} alt="" /> : <span className="pf-site-kit-none">No share image</span>;
  return (
    <>
      <h4>Link card preview</h4>
      <div className="pf-site-kit-cards">
        <figure className="pf-site-kit-card" data-size="large" aria-label="Large link card">
          <div className="pf-site-kit-card-image">{image}</div>
          <figcaption>
            <span className="pf-site-kit-host">{where}</span>
            <strong>{site.title}</strong>
            <span>{site.description}</span>
          </figcaption>
        </figure>
        <figure className="pf-site-kit-card" data-size="small" aria-label="Small link card">
          <div className="pf-site-kit-card-image">{image}</div>
          <figcaption>
            <strong>{site.title}</strong>
            <span>{site.description}</span>
            <span className="pf-site-kit-host">{where}</span>
          </figcaption>
        </figure>
      </div>
      {meta && !site.url && (
        <p className="pf-field-hint">Social apps show the share image only when the site address is set.</p>
      )}
    </>
  );
}

/** Asks the connected AI for a design. Shown only when one is connected; saved only on Accept. */
function MakeWithAi({
  kind,
  config,
  save,
  busy: saving
}: {
  kind: Kind;
  config: PortfolioConfig;
  save: Save;
  busy: boolean;
}) {
  const { settings } = useAiSettings();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [made, setMade] = useState<{ url: string; blob: Blob; removed: string[]; svg: string; alt: string } | null>(
    null
  );
  const running = useRef<AbortController | null>(null);
  const sendButton = useRef<HTMLButtonElement>(null);
  const shown = useRef<HTMLDivElement>(null);
  useEffect(() => () => running.current?.abort(), []);
  // The design gets focus when it arrives, so the keyboard lands on Accept and Reject.
  useEffect(() => {
    if (made) shown.current?.focus();
  }, [made]);
  useEffect(() => () => void (made && URL.revokeObjectURL(made.url)), [made]);
  const ready = useMemo(() => settings?.providers.find((p) => p.id === settings.provider)?.ready, [settings]);
  if (!settings || !ready) return null;
  const label = kind === 'favicon' ? 'site icon' : 'share image';
  const { width, height } = SIZE[kind];

  const send = async () => {
    if (running.current) return;
    const control = new AbortController();
    running.current = control;
    setBusy(true);
    setError('');
    setMade(null);
    const r = await askSvg(kind, config, colors(config), askServer(settings), control.signal);
    try {
      if (!r.ok) {
        if (!('cancelled' in r && r.cancelled) && !control.signal.aborted) setError(r.message);
        return;
      }
      const blob = await svgToImage(r.svg, width, height, { type: kind === 'favicon' ? 'image/png' : 'image/jpeg' });
      setMade({ url: URL.createObjectURL(blob), blob, removed: r.removed, svg: r.svg, alt: r.alt });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The design could not be drawn');
    } finally {
      running.current = null;
      setBusy(false);
    }
  };

  return (
    <div className="pf-site-kit-ai" role="group" aria-label={`Make a ${label} with AI`}>
      <SendButton
        busy={busy}
        disabled={saving}
        what={kind === 'favicon' ? 'your name and colours' : 'your name, headline and colours'}
        onClick={send}
        onCancel={() => running.current?.abort()}
        sendRef={sendButton}
      >
        Make with AI
      </SendButton>
      {error && (
        <p className="pf-field-error" role="alert">
          {error}
        </p>
      )}
      {made && (
        <div className="pf-site-kit-made" ref={shown} tabIndex={-1} role="group" aria-label={`Proposed ${label}`}>
          <img
            src={made.url}
            alt={`The ${label} from the AI`}
            data-svg={made.svg}
            width={kind === 'favicon' ? 96 : 240}
            height={kind === 'favicon' ? 96 : 126}
          />
          {made.removed.length > 0 && (
            <p className="pf-field-hint">Removed from the design: {made.removed.join(', ')}.</p>
          )}
          <div className="pf-actions">
            <button
              type="button"
              className="pf-button"
              data-primary=""
              aria-disabled={saving}
              onClick={async () => {
                if (saving) return;
                if (!(await save(kind === 'favicon' ? 'favicon' : 'ogImage', made.blob, made.alt, 'ai'))) return;
                setMade(null);
                // The design goes away; the note says it is set, and focus goes back to Make with AI.
                sendButton.current?.focus();
              }}
            >
              Accept
            </button>
            <button
              type="button"
              className="pf-button"
              onClick={() => {
                setMade(null);
                sendButton.current?.focus();
              }}
            >
              Reject
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
