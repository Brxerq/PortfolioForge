/**
 * A 2D context that records what a game's own draw() paints, in canvas pixels, instead of pixels: rectangles and
 * ellipses with their colour and alpha, and cuts of an image. It draws nothing. Any other drawing call throws, so a
 * game that starts to use one fails the generator instead of losing a part of its picture.
 */
export type Op =
  | { k: 'r'; x: number; y: number; w: number; h: number; fill: string; a: number }
  | { k: 'e'; x: number; y: number; rx: number; ry: number; fill: string; a: number }
  | {
      k: 'i';
      src: number[];
      x: number;
      y: number;
      w: number;
      h: number;
      flip: boolean;
      a: number;
      image: CanvasImageSource;
    };

/** `ignore` is the backdrop the game copies in first: the card draws it as one picture. */
export function recorder(width: number, height: number, ignore?: CanvasImageSource) {
  const real = Object.assign(document.createElement('canvas'), { width, height }).getContext('2d')!;
  let ops: Op[] = [];
  let path: { x: number; y: number; rx: number; ry: number }[] = [];
  const at = (x: number, y: number) => {
    const m = real.getTransform();
    return { x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f, sx: m.a, sy: m.d };
  };
  const fill = () => String(real.fillStyle);
  const own: Record<string, (...v: never[]) => unknown> = {
    fillRect(x: number, y: number, w: number, h: number) {
      const p = at(x, y);
      const [rw, rh] = [w * p.sx, h * p.sy];
      ops.push({
        k: 'r',
        x: Math.min(p.x, p.x + rw),
        y: Math.min(p.y, p.y + rh),
        w: Math.abs(rw),
        h: Math.abs(rh),
        fill: fill(),
        a: real.globalAlpha
      });
    },
    beginPath() {
      path = [];
    },
    ellipse(x: number, y: number, rx: number, ry: number) {
      const p = at(x, y);
      path.push({ x: p.x, y: p.y, rx: Math.abs(rx * p.sx), ry: Math.abs(ry * p.sy) });
    },
    fill() {
      for (const e of path) ops.push({ k: 'e', ...e, fill: fill(), a: real.globalAlpha });
    },
    drawImage(image: CanvasImageSource, ...v: number[]) {
      if (image === ignore) return;
      if (v.length !== 8) throw new Error('drawImage without a source rectangle');
      const [sx, sy, sw, sh, dx, dy, dw, dh] = v as [number, number, number, number, number, number, number, number];
      const p = at(dx, dy);
      const [w, h] = [dw * p.sx, dh * p.sy];
      ops.push({
        k: 'i',
        image,
        src: [sx, sy, sw, sh],
        x: Math.min(p.x, p.x + w),
        y: Math.min(p.y, p.y + h),
        w: Math.abs(w),
        h: Math.abs(h),
        flip: w < 0,
        a: real.globalAlpha
      });
    }
  };
  const drawing = [
    'arc',
    'rect',
    'moveTo',
    'lineTo',
    'stroke',
    'strokeRect',
    'fillText',
    'strokeText',
    'clearRect',
    'putImageData',
    'roundRect',
    'quadraticCurveTo',
    'bezierCurveTo'
  ];
  const ctx = new Proxy(real, {
    get(target, key: string) {
      if (key in own) return own[key];
      if (drawing.includes(key)) throw new Error(`the recorder does not know ${key}`);
      const v = Reflect.get(target, key) as unknown;
      return typeof v === 'function' ? (v as (...a: unknown[]) => unknown).bind(target) : v;
    },
    set(target, key, value) {
      return Reflect.set(target, key, value);
    }
  });
  return {
    ctx,
    take() {
      const out = ops;
      ops = [];
      return out;
    }
  };
}
