'use client';
import { useEffect, useRef } from 'react';
import { earthMask } from './earth';

const S = 192; // one canvas pixel per CSS pixel of the w-48 box, so the dots stay even
const RAD = Math.PI / 180;
const MAX_LAT = 50 * RAD;
type RGB = [number, number, number];
type Aim = { lon: number; lat: number; id: number; zoom: number; pin: boolean };
/** Seconds for the arc from home to reach the chosen place. */
const ARC_S = 0.6;
/** A place on the unit globe: x east, y north, z toward lon 0. */
const unit = (lon: number, lat: number): RGB => [
  Math.cos(lat) * Math.sin(lon),
  Math.sin(lat),
  Math.cos(lat) * Math.cos(lon)
];

export const GLOBE_SIZE = S;
export type GlobePlace = { lon: number; lat: number; zoom?: number };

/** Draws the globe on `cv` and keeps it turning while it shows; returns the stop. */
export function mountGlobe(
  cv: HTMLCanvasElement,
  homeLon: number,
  homeLat: number,
  aimRef: { current: Aim | null },
  pins: { current: GlobePlace[] },
  redraw: { current: () => void }
): (() => void) | undefined {
  const ctx = cv.getContext('2d');
  if (!ctx) return;
  let dead = false,
    raf = 0,
    last = 0,
    drawn = 0,
    visible = false;
  let lon = 60 * RAD,
    lat = 18 * RAD,
    zoom = 1;
  let arc = 0; // 0 to 1: how much of the arc from home is drawn
  let now = 0,
    landed = -9; // seconds: the clock of the pulses, and when the arc got to the country
  let mask: Uint8ClampedArray | null = null,
    mw = 0,
    mh = 0;
  let LAND: RGB = [0, 0, 0],
    CLIENT: RGB = [0, 0, 0],
    HOME: RGB = [0, 0, 0];
  // The OS setting and the owner's look.motion "none" both keep it still; the builder can switch motion live.
  const calm = () =>
    matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'none';
  let still = calm();
  cv.width = cv.height = S;
  const out = ctx.createImageData(S, S);
  const R = S / 2 - 2;

  // the canvas turns any CSS colour into #rrggbb
  const tone = (name: string): RGB => {
    ctx.fillStyle = getComputedStyle(cv).getPropertyValue(name).trim() || '#000';
    const hex = String(ctx.fillStyle);
    return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB;
  };
  const tones = () => {
    LAND = tone('--muted-foreground');
    CLIENT = tone('--link-color');
    HOME = tone('--info');
  };

  /** Where a place is on the canvas, or null when it is on the far side or outside the round frame. */
  const spot = (plon: number, plat: number): [number, number] | null => {
    const sl = Math.sin(lat),
      cl = Math.cos(lat),
      dl = plon - lon,
      cp = Math.cos(plat),
      sp = Math.sin(plat);
    if (sl * sp + cl * cp * Math.cos(dl) <= 0) return null;
    const x = cp * Math.sin(dl) * zoom,
      y = (cl * sp - sl * cp * Math.cos(dl)) * zoom;
    return x * x + y * y > 1 ? null : [Math.round(S / 2 + x * R), Math.round(S / 2 - y * R)];
  };
  /** A ring that grows and fades. q goes from 0 to 1. */
  const ring = (p: [number, number] | null, q: number, size: number, alpha: number) => {
    if (!ctx || !p || still || q < 0 || q >= 1) return;
    ctx.globalAlpha = alpha * (1 - q);
    ctx.strokeStyle = `rgb(${HOME.join(',')})`;
    ctx.beginPath();
    ctx.arc(p[0], p[1], 2 + size * q, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.globalAlpha = 1;
  };

  function draw() {
    if (!mask || !ctx) return;
    const d = out.data,
      sl = Math.sin(lat),
      cl = Math.cos(lat),
      chosen = aimRef.current?.id ?? 0;
    d.fill(0);
    for (let py = 0; py < S; py++)
      for (let px = 0; px < S; px++) {
        // sx, sy is the place in the round frame. Zoomed in, the frame shows the middle of the globe.
        const sx = (px - S / 2 + 0.5) / R,
          sy = -(py - S / 2 + 0.5) / R,
          rr = sx * sx + sy * sy;
        if (rr > 1) continue;
        const x = sx / zoom,
          y = sy / zoom;
        const z = Math.sqrt(1 - rr / (zoom * zoom));
        const phi = Math.asin(z * sl + y * cl);
        const lam = lon + Math.atan2(x, z * cl - y * sl);
        const u = (((((lam / (2 * Math.PI) + 0.5) % 1) + 1) % 1) * mw) | 0;
        const v = Math.min(mh - 1, ((0.5 - phi / Math.PI) * mh) | 0);
        const m = (v * mw + u) * 4;
        const land = mask[m]!,
          client = mask[m + 1]!,
          home = mask[m + 2]!;
        let c: RGB | null = null,
          a = 255;
        if (home > 128) c = HOME;
        else if (client > 10)
          c = Math.round(client / 20) === chosen || (px + py) % 2 === 0 || px % 2 === 0 ? CLIENT : null;
        else if (land > 128) {
          if ((px + py) % 2 === 0) {
            c = LAND;
            a = 150;
          }
        } else if (rr > 0.95 && (px + py) % 3 === 0) {
          c = LAND;
          a = 90;
        } // dotted rim
        if (!c) continue;
        const o = (py * S + px) * 4;
        d[o] = c[0];
        d[o + 1] = c[1];
        d[o + 2] = c[2];
        d[o + 3] = a;
      }
    ctx.putImageData(out, 0, 0);
    const hp = spot(homeLon, homeLat); // home is a small amber square
    if (hp) {
      ctx.fillStyle = `rgb(${HOME.join(',')})`;
      ctx.fillRect(hp[0] - 2, hp[1] - 2, 4, 4);
    }
    for (const place of pins.current) {
      // every place keeps a small dot
      const p = spot(place.lon * RAD, place.lat * RAD);
      if (p) {
        ctx.fillStyle = `rgb(${CLIENT.join(',')})`;
        ctx.fillRect(p[0] - 2, p[1] - 2, 4, 4);
      }
    }
    const aim = aimRef.current;
    if (aim?.pin) {
      // a pin on a country too small to have a shape, when it is on the near side
      const p = spot(aim.lon, aim.lat);
      if (p) {
        const [px, py] = p;
        ctx.fillStyle = `rgb(${CLIENT.join(',')})`;
        ctx.fillRect(px - 3, py - 3, 6, 6);
        ctx.fillStyle = `rgb(${HOME.join(',')})`;
        ctx.fillRect(px - 2, py - 2, 4, 4);
      }
    }
    if (aim && arc > 0) {
      // a dotted great circle from home to the chosen place, lifted off the ground in the middle
      const [ax, ay, az] = unit(homeLon, homeLat),
        [bx, by, bz] = unit(aim.lon, aim.lat);
      const w = Math.acos(Math.max(-1, Math.min(1, ax * bx + ay * by + az * bz)));
      if (w > 0.02 && w < 3.1) {
        // not home itself, and not the far point, which has no one shortest way
        const n = Math.min(400, Math.ceil((w * R * zoom) / 4)),
          sw = Math.sin(w),
          co = Math.cos(lon),
          so = Math.sin(lon);
        const end = Math.round(n * (1 - (1 - arc) ** 3));
        ctx.fillStyle = `rgb(${HOME.join(',')})`;
        for (let i = 1; i <= end; i++) {
          const t = i / n,
            ka = Math.sin((1 - t) * w) / sw,
            kb = Math.sin(t * w) / sw;
          const vx = ka * ax + kb * bx,
            vy = ka * ay + kb * by,
            vz = ka * az + kb * bz;
          const x = vx * co - vz * so,
            zf = vx * so + vz * co;
          if (sl * vy + cl * zf <= 0) continue; // on the far side
          const lift = (1 + 0.12 * Math.sin(Math.PI * t) * Math.min(1, w)) * zoom;
          const sx = x * lift,
            sy = (cl * vy - sl * zf) * lift;
          if (sx * sx + sy * sy > 1) continue; // outside the round frame
          ctx.fillRect(Math.round(S / 2 + sx * R) - 1, Math.round(S / 2 - sy * R) - 1, 2, 2);
        }
      }
    }
    ring(spot(homeLon, homeLat), (now % 2.4) / 2.4, 8, 0.7); // home keeps a slow pulse
    if (aim) ring(spot(aim.lon, aim.lat), (now - landed) / 0.5, 11, 0.9); // one pulse where the arc lands
  }

  function frame(t: number) {
    raf = 0;
    const dt = Math.max(0, Math.min(0.05, (t - last) / 1000 || 0));
    last = t;
    now += dt;
    const aim = aimRef.current;
    if (aim) {
      const k = 1 - Math.exp(-dt * 5);
      lon += Math.atan2(Math.sin(aim.lon - lon), Math.cos(aim.lon - lon)) * k; // shortest way round
      lat += (Math.max(-MAX_LAT, Math.min(MAX_LAT, aim.lat)) - lat) * k;
      zoom += (aim.zoom - zoom) * k;
      if (arc < 1 && (arc = Math.min(1, arc + dt / ARC_S)) === 1) landed = now;
    } else {
      zoom += (1 - zoom) * (1 - Math.exp(-dt * 5));
      lon += dt * 8 * RAD;
      lat += (18 * RAD - lat) * (1 - Math.exp(-dt * 2));
    }
    // The slow idle spin draws at 20 fps: each draw works out every pixel of the globe.
    if (aim || Math.abs(zoom - 1) > 0.01 || t - drawn >= 45) {
      drawn = t;
      draw();
    }
    if (visible && !still && !dead) raf = requestAnimationFrame(frame);
  }
  const kick = () => {
    if (!raf && visible && !still && !dead) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };

  redraw.current = () => {
    const aim = aimRef.current;
    arc = still && aim ? 1 : 0;
    if (still) zoom = aim?.zoom ?? 1;
    if (still && aim) {
      lon = aim.lon;
      lat = Math.max(-MAX_LAT, Math.min(MAX_LAT, aim.lat));
    }
    if (still) draw();
    else kick();
  };

  ({ data: mask, width: mw, height: mh } = earthMask());
  tones();
  draw();
  kick();
  cv.dataset.ready = 'true';

  // The last entry of a call is the current state.
  const io = new IntersectionObserver((entries) => {
    visible = !!entries[entries.length - 1]?.isIntersecting;
    kick();
  });
  io.observe(cv);
  // Light or dark is the `dark` class on <html>, the palette is data-palette, look.motion is data-motion.
  const mo = new MutationObserver(() => {
    still = calm();
    tones();
    draw();
    kick();
  });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-palette', 'data-motion'] });
  return () => {
    dead = true;
    cancelAnimationFrame(raf);
    io.disconnect();
    mo.disconnect();
  };
}

/**
 * A dotted globe on a 2D canvas. The land comes from earth.ts, a coarse map drawn in this repo.
 * `aim(place)` turns the globe to a place, pins it and draws the arc from `home`; `aim(null)` lets it spin.
 * Places are in degrees.
 */
export function useGlobe(home: { lon: number; lat: number }, places: GlobePlace[] = []) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const homeLon = home.lon * RAD;
  const homeLat = home.lat * RAD;
  const aimRef = useRef<Aim | null>(null);
  const redraw = useRef<() => void>(() => {});
  const pins = useRef(places);
  pins.current = places;

  useEffect(() => {
    const cv = canvas.current;
    return cv ? mountGlobe(cv, homeLon, homeLat, aimRef, pins, redraw) : undefined;
  }, [homeLon, homeLat]);

  const aim = (place: GlobePlace | null) => {
    aimRef.current = place
      ? { lon: place.lon * RAD, lat: place.lat * RAD, id: 0, zoom: place.zoom ?? 1, pin: true }
      : null;
    redraw.current();
  };

  return { canvas, aim };
}
