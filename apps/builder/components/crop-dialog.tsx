'use client';
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent
} from 'react';
import { fill, useT } from '../lib/i18n';
import { fit, keyCrop, outSize, RATIOS, resizeTo, startCrop, type Crop, type RatioId } from '../lib/image-crop';
import './crop-dialog.css';

/**
 * The crop step after a picture is picked. `onDone(crop)` uploads that part; `onDone(null)` (Skip) the whole
 * picture; `onCancel` uploads nothing. No <form>: the editor may sit in one.
 */
export function CropDialog({
  file,
  ratio: first,
  maxSide,
  onDone,
  onCancel
}: {
  file: File;
  ratio: RatioId;
  maxSide: number;
  onDone: (crop: Crop | null) => void;
  onCancel: () => void;
}) {
  const t = useT().crop;
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [url, setUrl] = useState('');
  const [size, setSize] = useState<{ W: number; H: number } | null>(null);
  const [ratio, setRatio] = useState<RatioId>(first);
  const [crop, setCrop] = useState<Crop | null>(null);
  const drag = useRef<{ x: number; y: number; from: Crop; corner: boolean } | null>(null);
  const titleId = useId();
  const keysId = useId();
  const sizeId = useId();
  const r = RATIOS[ratio];

  useEffect(() => {
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  const finish = (go: () => void) => {
    dialog.current?.close();
    go();
  };

  const loaded = (img: HTMLImageElement) => {
    const W = img.naturalWidth;
    const H = img.naturalHeight;
    // An SVG with no size of its own has no pixels to crop by: it goes whole.
    if (!W || !H) return finish(() => onDone(null));
    setSize({ W, H });
    setCrop(startCrop(W, H, r));
  };
  // It opens once the picture is read and drawn with its box, so the saved size is there from the start.
  useLayoutEffect(() => {
    if (crop && !dialog.current?.open) dialog.current?.showModal();
  }, [crop]);

  const pick = (id: RatioId) => {
    setRatio(id);
    if (size) setCrop(startCrop(size.W, size.H, RATIOS[id]));
  };

  /** Pointer moves in screen pixels; the crop is in the picture's own. */
  const onDown = (e: ReactPointerEvent, corner: boolean) => {
    if (!crop) return;
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, from: crop, corner };
  };
  const onMove = (e: ReactPointerEvent) => {
    const d = drag.current;
    const box = stage.current?.getBoundingClientRect();
    if (!d || !size || !box?.width) return;
    const k = size.W / box.width;
    const dx = (e.clientX - d.x) * k;
    const dy = (e.clientY - d.y) * k;
    setCrop(
      d.corner
        ? resizeTo(d.from, d.from.w + dx, d.from.h + dy, size.W, size.H, r)
        : fit({ ...d.from, x: d.from.x + dx, y: d.from.y + dy }, size.W, size.H, r)
    );
  };
  const onUp = () => {
    drag.current = null;
  };

  const out = crop ? outSize(crop, maxSide) : null;
  const pct = (v: number, of: number) => `${(100 * v) / of}%`;

  return (
    <dialog
      ref={dialog}
      className="pf-wizard pf-crop"
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        finish(onCancel);
      }}
    >
      <h2 id={titleId}>{t.title}</h2>
      <fieldset className="pf-crop-ratios">
        <legend>{t.ratio}</legend>
        {(Object.keys(RATIOS) as RatioId[]).map((id) => (
          <label key={id}>
            <input type="radio" name={`${titleId}-ratio`} checked={ratio === id} onChange={() => pick(id)} />
            {id === 'free' ? t.free : <span dir="ltr">{id}</span>}
          </label>
        ))}
      </fieldset>
      {/* The picture and the box sit left to right in every language, as the picture does. */}
      <div
        className="pf-crop-stage"
        ref={stage}
        dir="ltr"
        style={size ? ({ '--pf-crop-ratio': size.W / size.H } as CSSProperties) : undefined}
      >
        {url && (
          <img
            src={url}
            alt=""
            draggable={false}
            onLoad={(e) => loaded(e.currentTarget)}
            // Not a picture the browser can read: the upload says so at once.
            onError={() => finish(() => onDone(null))}
          />
        )}
        {crop && size && (
          <div
            className="pf-crop-box"
            // An application, so a screen reader passes the arrow keys through instead of reading on.
            role="application"
            aria-roledescription={t.box}
            tabIndex={0}
            aria-label={t.title}
            aria-describedby={`${keysId} ${sizeId}`}
            style={{
              left: pct(crop.x, size.W),
              top: pct(crop.y, size.H),
              width: pct(crop.w, size.W),
              height: pct(crop.h, size.H)
            }}
            onKeyDown={(e) => {
              // Ctrl, Cmd or Alt keys stay the browser's (zoom, back).
              if (e.ctrlKey || e.metaKey || e.altKey) return;
              const next = keyCrop(crop, e.key, e.shiftKey, size.W, size.H, r);
              if (!next) return;
              e.preventDefault();
              setCrop(next);
            }}
            onPointerDown={(e) => onDown(e, false)}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
          >
            {/* For a pointer only; the keys do the same. */}
            <span className="pf-crop-corner" aria-hidden="true" onPointerDown={(e) => onDown(e, true)} />
          </div>
        )}
      </div>
      <p id={keysId} className="pf-field-hint">
        {t.keys}
      </p>
      <p id={sizeId} className="pf-field-hint" role="status">
        {out && fill(t.size, { w: out.w, h: out.h })}
      </p>
      <div className="pf-actions">
        <button
          type="button"
          className="pf-button"
          data-primary
          disabled={!crop}
          onClick={() => crop && finish(() => onDone(crop))}
        >
          {t.apply}
        </button>
        <button type="button" className="pf-button" onClick={() => finish(() => onDone(null))}>
          {t.skip}
        </button>
        <button type="button" className="pf-button" onClick={() => finish(onCancel)}>
          {t.cancel}
        </button>
      </div>
    </dialog>
  );
}
