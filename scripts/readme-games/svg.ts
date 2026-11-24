/**
 * A 2D context that records what a game's own paint() draws as SVG elements instead of pixels, for the games that
 * draw in the page's colours (runner, snake, fold, anvil). Give the game `SENTINEL` as its ink: each colour token is
 * a colour no game uses, so the card can put its own token there (`TOKEN_OF`). Fonts come back as `pf-mono`,
 * `pf-body` and `pf-display`. A drawing call it does not know throws, so nothing goes missing without a word.
 */
import type { Ink } from '../../packages/sections/src/hero/games/canvas';

const TOKENS = [
  'bg',
  'surface',
  'surface2',
  'fg',
  'muted',
  'border',
  'accent',
  'accentFg',
  'danger',
  'success'
] as const;
/** The card's token for each sentinel colour (`ColorTokens` keys). */
export const TOKEN_OF: Record<string, string> = {};
const ink = { mono: 'pf-mono', body: 'pf-body', display: 'pf-display' } as Record<string, string | boolean>;
TOKENS.forEach((k, i) => {
  const hex = `#0${(i + 1).toString(16).padStart(2, '0')}0f0`;
  ink[k] = hex;
  TOKEN_OF[hex] = { surface2: 'surface-2', muted: 'fg-muted', accentFg: 'accent-fg' }[k as string] ?? k;
});
export const sentinel = (dark: boolean) => ({ ...ink, dark }) as unknown as Ink;

const r1 = (n: number) => Math.round(n * 10) / 10;
type Gradient = { svg: (id: string, dx: number, dy: number) => string; stops: [number, string][] };

/** Gradients, clips and small pictures the elements point at, shared by every recorder: one id each. */
const defs = new Map<string, string>();
/** What each small canvas a game draws to first (a sprite cache) holds, while `capture` is on. */
const canvases = new WeakMap<HTMLCanvasElement, { all: Part[] }>();

/**
 * One painted part: its SVG with its first point at 0 0 (`s`), where that point is on the canvas, and its alpha. The
 * same shape painted elsewhere has the same `s`, so the card can move one element instead of drawing it again.
 */
export type Part = { s: string; x: number; y: number; a: number; c?: string };
/** A part as plain SVG, where it was painted. */
export const placed = (p: Part) => {
  const g = `<g transform="translate(${p.x} ${p.y})"${p.a < 1 ? ` opacity="${p.a}"` : ''}>${p.s}</g>`;
  return p.c ? `<g clip-path="url(#${p.c})">${g}</g>` : g;
};
/**
 * A sprite's parts, small: the round dots and square pixels of one colour as one path (a round dot is a line of no
 * length with round ends). Each such path sits where its colour is first painted.
 */
function packed(parts: readonly Part[]) {
  const out: (string | { key: string })[] = [];
  const paths = new Map<string, string>();
  const add = (key: string, d: string) => {
    if (!paths.has(key)) {
      out.push({ key });
      paths.set(key, '');
    }
    paths.set(key, paths.get(key)! + d);
  };
  for (const p of parts) {
    // A glowing pixel: the glow goes round the whole path of its colour.
    const [, glow = '', s = p.s] = /^<g filter="url\(#(k\d+)\)">(.*)<\/g>$/.exec(p.s) ?? [];
    const dot = /^<path d="M0 0A([\d.]+) \1 0 1 1 (-[\d.]+) 0A\1 \1 0 1 1 0 0" fill="([^"]+)"\/>$/.exec(s);
    const box = /^<path d="M0 0L([\d.]+) 0L\1 ([\d.]+)L0 \2Z" fill="([^"]+)"\/>$/.exec(s);
    if (p.a === 1 && !p.c && dot)
      add(
        `${glow}|stroke="${dot[3]}" stroke-width="${r1(+dot[1]! * 2)}" stroke-linecap="round"`,
        `M${r1(p.x + +dot[2]! / 2)} ${p.y}h0`
      );
    else if (p.a === 1 && !p.c && box)
      add(`${glow}|fill="${box[3]}"`, `M${p.x} ${p.y}h${box[1]}v${box[2]}h-${box[1]}z`);
    else out.push(placed(p));
  }
  return out
    .map((o) => {
      if (typeof o === 'string') return o;
      const [glow, how] = o.key.split('|');
      const path = `<path d="${paths.get(o.key)}" ${how}/>`;
      return glow ? `<g filter="url(#${glow})">${path}</g>` : path;
    })
    .join('');
}

/** Absolute points, for a clip (it does not move with the part). */
const absolute = (d: string) => d.replace(MARK, (_, x: string, y: string) => `${r1(+x)} ${r1(+y)}`);
// Points are written as markers first, then made relative to the part's first point.
const MARK = /0001([-\d.e]+),([-\d.e]+)0002/g;

/** From now on every new canvas records too, so a copy of it (`drawImage`) is drawn from what it holds. */
let capturing = false;
export function capture() {
  if (capturing) return;
  capturing = true;
  // A Path2D made from SVG path text keeps its text, for stroke(path) and fill(path).
  const Native = window.Path2D;
  window.Path2D = class extends Native {
    text: string;
    constructor(d?: string | Path2D) {
      super(d as string);
      this.text = typeof d === 'string' ? d : '';
    }
  } as typeof Path2D;
  const get = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
    if (kind !== '2d' || canvases.has(this) || (this as { real?: boolean }).real)
      return get.call(this, kind as '2d', ...(rest as []));
    const rec = svgRecorder(this.width, this.height);
    const all: Part[] = [];
    canvases.set(this, { all });
    rec.onPush = (part) => all.push(part);
    return rec.ctx;
  } as typeof get;
}

export function svgRecorder(width: number, height: number, view?: { w: number; h: number }) {
  const canvas = Object.assign(document.createElement('canvas'), { width, height, real: true });
  const real = canvas.getContext('2d')!;
  let ops: Part[] = [];
  let d = '';
  // Fill and stroke are kept here, not on the real context: it would refuse the recorder's own gradients.
  let styles: { fill: unknown; stroke: unknown } = { fill: '#000', stroke: '#000' };
  const saved: (typeof styles)[] = [];
  let clip: string[] = [];
  const clips: string[][] = [];
  const pt = (x: number, y: number) => {
    const m = real.getTransform();
    return `0001${m.a * x + m.c * y + m.e},${m.b * x + m.d * y + m.f}0002`;
  };
  const unit = () => {
    const m = real.getTransform();
    return Math.sqrt(Math.abs(m.a * m.d - m.b * m.c));
  };
  const def = (body: string) => {
    let id = defs.get(body);
    if (!id) defs.set(body, (id = `k${defs.size}`));
    return id;
  };
  const grads: Gradient[] = [];
  const paint = (style: string | CanvasGradient | CanvasPattern) => {
    if (typeof style === 'string') return style;
    const g = style as unknown as Gradient;
    if (!g.svg) throw new Error('the recorder does not know this paint');
    // Made in push(), from the part's first point: the part is moved there, and its gradient with it.
    return `url(#@@${grads.push(g) - 1}@@)`;
  };
  const push = (svg: string, at?: { x: number; y: number }) => {
    if (real.globalAlpha <= 0.01) return;
    // Left out when all of it is well off the view (a copy drawn over an edge for wrapping).
    if (view) {
      const xs: number[] = [];
      const ys: number[] = [];
      for (const [, x, y] of svg.matchAll(MARK)) {
        xs.push(+x!);
        ys.push(+y!);
      }
      if (at) {
        xs.push(at.x);
        ys.push(at.y);
      }
      const pad = 24;
      if (
        xs.length &&
        (Math.max(...xs) < -pad ||
          Math.min(...xs) > view.w + pad ||
          Math.max(...ys) < -pad ||
          Math.min(...ys) > view.h + pad)
      )
        return;
    }
    const first =
      at ??
      (/0001([-\d.e]+),([-\d.e]+)0002/.exec(svg) ?? [0, 0, 0])
        .slice(1)
        .map(Number)
        .reduce((o, v, i) => ({ ...o, [i ? 'y' : 'x']: v }), { x: 0, y: 0 });
    svg = svg.replace(/@@(\d+)@@/g, (_, i: string) => def(grads[+i]!.svg('ID', first.x, first.y)));
    // A glow (the canvas shadow with no offset) as a blurred copy under the part.
    if (real.shadowBlur > 0 && !/rgba\(0, 0, 0, 0\)/.test(real.shadowColor)) {
      const blur = r1((real.shadowBlur / 2) * unit());
      const id = def(
        `<filter id="ID" x="-1" y="-1" width="3" height="3"><feDropShadow dx="0" dy="0" stdDeviation="${blur}" flood-color="${real.shadowColor}"/></filter>`
      );
      svg = `<g filter="url(#${id})">${svg}</g>`;
    }
    const [ox, oy] = [r1(first.x), r1(first.y)];
    const part: Part = {
      // From the exact first point, so the same shape is written the same wherever it is.
      s: svg.replace(MARK, (_, x: string, y: string) => `${r1(+x - first.x)} ${r1(+y - first.y)}`),
      x: ox,
      y: oy,
      a: Math.round(real.globalAlpha * 20) / 20,
      ...(clip.length ? { c: clip[clip.length - 1] } : {})
    };
    (self.onPush ?? ((v: Part) => ops.push(v)))(part);
  };
  const arc = (x: number, y: number, r: number, a0: number, a1: number, ccw = false) => {
    let sweep = ccw ? a0 - a1 : a1 - a0;
    if (sweep < 0) sweep += Math.PI * 2;
    const full = Math.abs(a1 - a0) >= Math.PI * 2 - 1e-6;
    const at = (a: number) => pt(x + r * Math.cos(a), y + r * Math.sin(a));
    const rr = r1(r * unit());
    const m = real.getTransform();
    // A flip turns the arc the other way round.
    const flip = m.a * m.d - m.b * m.c < 0;
    const dir = (ccw ? 0 : 1) ^ (flip ? 1 : 0);
    d += `${d ? 'L' : 'M'}${at(a0)}`;
    if (full) {
      const mid = a0 + (ccw ? -Math.PI : Math.PI);
      d += `A${rr} ${rr} 0 1 ${dir} ${at(mid)}A${rr} ${rr} 0 1 ${dir} ${at(a0)}`;
    } else d += `A${rr} ${rr} 0 ${sweep > Math.PI ? 1 : 0} ${dir} ${at(a1)}`;
  };
  // Only moves and lines (the snake's body): each point through the transform.
  const pathText = (path: Path2D) => {
    const text = (path as Path2D & { text?: string }).text ?? '';
    if (/[^MLe\d\s.,-]/.test(text)) throw new Error('the recorder knows only M and L in a Path2D');
    return text.replace(
      /([ML])\s*([-\d.e]+)[\s,]+([-\d.e]+)/g,
      (_, c: string, x: string, y: string) => `${c}${pt(+x, +y)}`
    );
  };
  const rectPath = (x: number, y: number, w: number, h: number) =>
    `M${pt(x, y)}L${pt(x + w, y)}L${pt(x + w, y + h)}L${pt(x, y + h)}Z`;
  const fontOf = () => {
    const f = real.font;
    const size = Number(/([\d.]+)px/.exec(f)?.[1] ?? 10);
    const weight = /\b(bold|[1-9]00)\b/.exec(f)?.[1] ?? '400';
    const family = /pf-(mono|body|display)/.exec(f)?.[0] ?? 'pf-body';
    return { size, weight: weight === 'bold' ? '700' : weight, family };
  };
  const text = (s: string, x: number, y: number, how: string) => {
    const m = real.getTransform();
    const f = fontOf();
    const anchor = { center: 'middle', right: 'end', end: 'end' }[real.textAlign as string] ?? 'start';
    const base = { middle: 'central', top: 'hanging', hanging: 'hanging', bottom: 'text-after-edge' }[
      real.textBaseline as string
    ];
    const esc = s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const [n, at] = [
      (v: number) => Math.round(v * 1000) / 1000,
      { x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f }
    ];
    push(
      `<text${m.a === 1 && m.d === 1 && !m.b && !m.c ? '' : ` transform="matrix(${[m.a, m.b, m.c, m.d, 0, 0].map(n).join(' ')})"`} font-size="${r1(f.size)}" font-weight="${f.weight}" font-family="${f.family}"` +
        `${anchor === 'start' ? '' : ` text-anchor="${anchor}"`}${base ? ` dominant-baseline="${base}"` : ''} ${how}>${esc}</text>`,
      at
    );
  };
  const strokeOf = () => {
    const dash = real.getLineDash();
    return (
      ` fill="none" stroke="${paint(styles.stroke as string)}" stroke-width="${r1(real.lineWidth * unit())}"` +
      (real.lineCap !== 'butt' ? ` stroke-linecap="${real.lineCap}"` : '') +
      (real.lineJoin !== 'miter' ? ` stroke-linejoin="${real.lineJoin}"` : '') +
      (dash.length ? ` stroke-dasharray="${dash.map((v) => r1(v * unit())).join(' ')}"` : '')
    );
  };
  const gradient = (kind: 'linear' | 'radial', geo: number[]) => {
    const m = real.getTransform();
    const g: Gradient = {
      stops: [],
      svg: (_, dx, dy) => {
        const stops = g.stops.map(([o, c]) => `<stop offset="${r1(o)}" stop-color="${c}"/>`).join('');
        const t = `gradientUnits="userSpaceOnUse" gradientTransform="matrix(${[m.a, m.b, m.c, m.d, m.e - dx, m.f - dy].map(r1).join(' ')})"`;
        return kind === 'linear'
          ? `<linearGradient id="ID" x1="${r1(geo[0]!)}" y1="${r1(geo[1]!)}" x2="${r1(geo[2]!)}" y2="${r1(geo[3]!)}" ${t}>${stops}</linearGradient>`
          : `<radialGradient id="ID" fx="${r1(geo[0]!)}" fy="${r1(geo[1]!)}" cx="${r1(geo[3]!)}" cy="${r1(geo[4]!)}" r="${r1(geo[5]!)}" ${t}>${stops}</radialGradient>`;
      }
    };
    return Object.assign(g, { addColorStop: (o: number, c: string) => g.stops.push([o, c]) });
  };
  const own: Record<string, (...v: never[]) => unknown> = {
    save() {
      clips.push(clip);
      saved.push({ ...styles });
      real.save();
    },
    restore() {
      clip = clips.pop() ?? [];
      styles = saved.pop() ?? styles;
      real.restore();
    },
    beginPath() {
      d = '';
    },
    moveTo(x: number, y: number) {
      d += `M${pt(x, y)}`;
    },
    lineTo(x: number, y: number) {
      d += `${d ? 'L' : 'M'}${pt(x, y)}`;
    },
    quadraticCurveTo(cx: number, cy: number, x: number, y: number) {
      d += `Q${pt(cx, cy)} ${pt(x, y)}`;
    },
    bezierCurveTo(ax: number, ay: number, bx: number, by: number, x: number, y: number) {
      d += `C${pt(ax, ay)} ${pt(bx, by)} ${pt(x, y)}`;
    },
    closePath() {
      d += 'Z';
    },
    arc(x: number, y: number, r: number, a0: number, a1: number, ccw?: boolean) {
      arc(x, y, r, a0, a1, ccw);
    },
    ellipse(x: number, y: number, rx: number, ry: number, rot: number, a0: number, a1: number) {
      if (rot || Math.abs(a1 - a0) < Math.PI * 2 - 1e-6)
        throw new Error('the recorder knows only whole, upright ellipses');
      const m = real.getTransform();
      const [ex, ey] = [r1(Math.abs(rx * m.a)), r1(Math.abs(ry * m.d))];
      const [cx, cy] = [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f];
      d += `M0001${cx - ex},${cy}0002a${ex} ${ey} 0 1 0 ${r1(2 * ex)} 0a${ex} ${ey} 0 1 0 ${r1(-2 * ex)} 0`;
    },
    rect(x: number, y: number, w: number, h: number) {
      d += rectPath(x, y, w, h);
    },
    roundRect(x: number, y: number, w: number, h: number, radius: number | number[]) {
      const r = Math.min(Math.abs(Array.isArray(radius) ? (radius[0] ?? 0) : radius), Math.abs(w) / 2, Math.abs(h) / 2);
      own.moveTo!((x + r) as never, y as never);
      own.lineTo!((x + w - r) as never, y as never);
      arc(x + w - r, y + r, r, -Math.PI / 2, 0);
      own.lineTo!((x + w) as never, (y + h - r) as never);
      arc(x + w - r, y + h - r, r, 0, Math.PI / 2);
      own.lineTo!((x + r) as never, (y + h) as never);
      arc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
      own.lineTo!(x as never, (y + r) as never);
      arc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
      d += 'Z';
    },
    fill(path?: Path2D) {
      if (path) d = pathText(path);
      if (d) push(`<path d="${d}" fill="${paint(styles.fill as string)}"/>`);
    },
    stroke(path?: Path2D) {
      if (path) d = pathText(path);
      if (d) push(`<path d="${d}"${strokeOf()}/>`);
    },
    clip() {
      clip = [...clip, def(`<clipPath id="ID"><path d="${absolute(d)}"/></clipPath>`)];
    },
    fillRect(x: number, y: number, w: number, h: number) {
      push(`<path d="${rectPath(x, y, w, h)}" fill="${paint(styles.fill as string)}"/>`);
    },
    strokeRect(x: number, y: number, w: number, h: number) {
      push(`<path d="${rectPath(x, y, w, h)}"${strokeOf()}/>`);
    },
    fillText(s: string, x: number, y: number) {
      text(s, x, y, `fill="${paint(styles.fill as string)}"`);
    },
    strokeText(s: string, x: number, y: number) {
      text(
        s,
        x,
        y,
        `fill="none" stroke="${paint(styles.stroke as string)}" stroke-width="${r1(real.lineWidth)}" stroke-linejoin="round"`
      );
    },
    createLinearGradient(x0: number, y0: number, x1: number, y1: number) {
      return gradient('linear', [x0, y0, x1, y1]);
    },
    createRadialGradient(x0: number, y0: number, r0: number, x1: number, y1: number, r: number) {
      return gradient('radial', [x0, y0, r0, x1, y1, r]);
    }
  };
  own.drawImage = ((image: HTMLCanvasElement, ...v: number[]) => {
    const held = canvases.get(image);
    if (!held || (v.length !== 2 && v.length !== 4))
      throw new Error('the recorder copies only a recorded canvas, whole');
    const [x, y, w = image.width, h = image.height] = v as [number, number, number?, number?];
    const id = def(`<g id="ID">${packed(held.all)}</g>`);
    const m = real.getTransform();
    const k = [w / image.width, h / image.height];
    push(
      `<use href="#${id}" transform="matrix(${[m.a * k[0]!, m.b * k[0]!, m.c * k[1]!, m.d * k[1]!, 0, 0].map((n) => Math.round(n * 1000) / 1000).join(' ')})"/>`,
      { x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f }
    );
  }) as never;
  const unknown = ['putImageData', 'clearRect', 'createPattern', 'arcTo', 'isPointInPath'];
  const ctx = new Proxy(real, {
    get(target, key: string) {
      if (key in own) return own[key];
      if (unknown.includes(key)) throw new Error(`the recorder does not know ${key}`);
      // A gradient is the recorder's own object: keep it here, the real context would refuse it.
      if (key === 'fillStyle' || key === 'strokeStyle') return styles[key === 'fillStyle' ? 'fill' : 'stroke'];
      const v = Reflect.get(target, key) as unknown;
      return typeof v === 'function' ? (v as (...a: unknown[]) => unknown).bind(target) : v;
    },
    set(target, key, value) {
      if (key === 'fillStyle' || key === 'strokeStyle') {
        // Colours as the canvas writes them (lowercase hex), so the card finds its sentinels.
        if (typeof value === 'string') {
          Reflect.set(target, key, value);
          value = Reflect.get(target, key);
        }
        styles[key === 'fillStyle' ? 'fill' : 'stroke'] = value;
        return true;
      }
      return Reflect.set(target, key, value);
    }
  });
  const self: { onPush?: (part: Part) => void } = {};
  return {
    set onPush(f: (part: Part) => void) {
      self.onPush = f;
    },
    ctx,
    /** The SVG elements painted since the last call. */
    take() {
      const out = ops;
      ops = [];
      return out;
    },
    /** The gradients, clips and sprites `used` points at (by `#id`, or a clip id), and those they point at. */
    defs(used: string) {
      const need = new Set([...used.matchAll(/#?\b(k\d+)\b/g)].map((m) => m[1]!));
      for (let more = true; more;) {
        more = false;
        for (const [body, id] of defs)
          if (need.has(id))
            for (const [, k] of body.matchAll(/#(k\d+)\b/g))
              if (!need.has(k!)) {
                need.add(k!);
                more = true;
              }
      }
      return [...defs]
        .filter(([, id]) => need.has(id))
        .map(([body, id]) => body.replace('id="ID"', `id="${id}"`))
        .join('');
    },
    reset() {
      styles = { fill: '#000', stroke: '#000' };
      real.setTransform(1, 0, 0, 1, 0, 0);
      real.globalAlpha = 1;
    }
  };
}
