'use client';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { BUILTINS, builtinSvg } from '@portfolioforge/engine';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { askServer, useAiSettings } from '../lib/ai/client';
import { fill, messagesNow, useLang, useT } from '../lib/i18n';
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
  const t = useT().siteKit;
  const lang = useLang();
  // A design's name inside a sentence: lowercase, except in German, where nouns keep their capital.
  const inSentence = (name: string) => (lang === 'de' ? name : name.toLowerCase());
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
        ? { ok: true, text: field === 'favicon' ? messagesNow().siteKit.setIcon : messagesNow().siteKit.setShare }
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
      setNote({ ok: false, text: e instanceof Error ? e.message : messagesNow().siteKit.drawFailed });
    }
  };
  const shareAlt = `${config.profile.name}: ${config.profile.headline}`.slice(0, 300);
  const found = warnings(config.site, messagesNow());

  return (
    <section className="pf-site-kit" aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`}>{t.title}</h3>
      {found.length > 0 && (
        <ul className="pf-site-kit-warnings" aria-label={t.warnings}>
          {found.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      )}

      <h4>{t.siteIcon}</h4>
      <div className="pf-site-kit-picks" role="group" aria-label={t.iconDesigns}>
        {c &&
          (Object.keys(FAVICON_SHAPES) as FaviconShape[]).map((shape) => {
            const svg = faviconSvg(shape, config.profile.name, c);
            const name = t.shapes[shape] ?? FAVICON_SHAPES[shape].label;
            return (
              <button
                key={shape}
                type="button"
                className="pf-site-kit-pick"
                aria-disabled={busy}
                aria-label={fill(t.useIcon, { name: inSentence(name) })}
                aria-pressed={isPicked('favicon', shape)}
                onClick={() => draw('favicon', shape, () => svgToImage(svg, FAVICON_SIZE, FAVICON_SIZE), '')}
              >
                <img src={svgUrl(svg)} alt="" width={48} height={48} />
                <span>{name}</span>
              </button>
            );
          })}
      </div>
      {c && <MakeWithAi kind="favicon" config={config} save={save} busy={busy} />}

      <h4>{t.shareImage}</h4>
      <div className="pf-site-kit-picks" role="group" aria-label={t.shareDesigns}>
        {c &&
          (Object.keys(SHARE_TEMPLATES) as ShareTemplate[]).map((tpl) => {
            const { svg, photo: slot } = shareSvg(tpl, config, c, !!photo);
            const name = t.templates[tpl] ?? SHARE_TEMPLATES[tpl].label;
            return (
              <button
                key={tpl}
                type="button"
                className="pf-site-kit-pick"
                aria-disabled={busy}
                aria-label={fill(t.useShare, { name: inSentence(name) })}
                aria-pressed={isPicked('ogImage', tpl)}
                onClick={() =>
                  draw(
                    'ogImage',
                    tpl,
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
                <span>{name}</span>
              </button>
            );
          })}
      </div>
      {c && <MakeWithAi kind="share" config={config} save={save} busy={busy} />}
      <p className="pf-field-hint">
        {photo ? t.photoIn : t.addPhoto} {t.ownPicture}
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
  const t = useT().siteKit;
  const { site } = config;
  const meta = site.ogImage && config.assets[site.ogImage.asset];
  const where = host(site.url) || t.noAddress;
  const image = meta ? <img src={`/${meta.path}`} alt="" /> : <span className="pf-site-kit-none">{t.noShare}</span>;
  return (
    <>
      <h4>{t.cards}</h4>
      <div className="pf-site-kit-cards">
        <figure className="pf-site-kit-card" data-size="large" aria-label={t.large}>
          <div className="pf-site-kit-card-image">{image}</div>
          <figcaption>
            <span className="pf-site-kit-host">{where}</span>
            <strong>{site.title}</strong>
            <span>{site.description}</span>
          </figcaption>
        </figure>
        <figure className="pf-site-kit-card" data-size="small" aria-label={t.small}>
          <div className="pf-site-kit-card-image">{image}</div>
          <figcaption>
            <strong>{site.title}</strong>
            <span>{site.description}</span>
            <span className="pf-site-kit-host">{where}</span>
          </figcaption>
        </figure>
      </div>
      {meta && !site.url && <p className="pf-field-hint">{t.needsUrl}</p>}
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
  const t = useT().siteKit;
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
  const label = kind === 'favicon' ? t.icon : t.share;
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
      setError(e instanceof Error ? e.message : messagesNow().siteKit.designFailed);
    } finally {
      running.current = null;
      setBusy(false);
    }
  };

  return (
    <div className="pf-site-kit-ai" role="group" aria-label={fill(t.make, { what: label })}>
      <SendButton
        busy={busy}
        disabled={saving}
        what={kind === 'favicon' ? t.sendIcon : t.sendShare}
        onClick={send}
        onCancel={() => running.current?.abort()}
        sendRef={sendButton}
      >
        {t.makeWithAi}
      </SendButton>
      {error && (
        <p className="pf-field-error" role="alert">
          {error}
        </p>
      )}
      {made && (
        <div
          className="pf-site-kit-made"
          ref={shown}
          tabIndex={-1}
          role="group"
          aria-label={fill(t.proposed, { what: label })}
        >
          <img
            src={made.url}
            alt={fill(t.fromAi, { what: label })}
            data-svg={made.svg}
            width={kind === 'favicon' ? 96 : 240}
            height={kind === 'favicon' ? 96 : 126}
          />
          {made.removed.length > 0 && (
            <p className="pf-field-hint">{fill(t.removed, { list: made.removed.join(', ') })}</p>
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
              {t.accept}
            </button>
            <button
              type="button"
              className="pf-button"
              onClick={() => {
                setMade(null);
                sendButton.current?.focus();
              }}
            >
              {t.reject}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
