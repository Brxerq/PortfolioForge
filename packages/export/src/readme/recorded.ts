import type { ColorTokens } from '@portfolioforge/themes';
import { README_GAMES } from './games-data';

/**
 * A hero game for the GitHub README's header card as the game itself draws it: its own backdrop, sprite sheet and
 * ball, moved through a recording of its demo (`pnpm gen:readme-games`), as CSS keyframes. Every moving group has
 * class `w`, so the card's reduced-motion rule stops it; each is drawn where the recording starts, so without the CSS
 * the clip is the first frame.
 */

const n1 = (n: number) => Math.round(n * 10) / 10;
const PX = 'style="image-rendering:pixelated"';

/** The card's slot: 840 by 280. */
const SLOT = { w: 840, h: 280 };

type Rules = { css: string; count: number; memo?: Map<string, string> };

/**
 * A keyframe rule from one value a sample: `fmt` writes the CSS of a value. Linear rules keep only the samples needed
 * to stay within `tol` of every sample (a steady move is two keyframes); step rules (`step-end`) keep only the changes.
 * A `fade` rule is linear, but jumps where a value changes by more than 0.2 in one sample (a part that blinks on).
 */
function track(
  r: Rules,
  seconds: number,
  values: number[][],
  fmt: (v: number[]) => string,
  step: boolean | 'fade' = false,
  tol = 0.05
): string {
  const n = values.length;
  const near = (a: number[], b: number[], d: number) => a.every((v, i) => Math.abs(v - b[i]!) < d);
  const frames: (readonly [number, number[]])[] = [];
  const at = (i: number) => frames.push([(i / n) * 100, values[i]!]);
  if (step === true) {
    at(0);
    for (let i = 1; i < n; i++) if (!near(values[i]!, values[i - 1]!, 0.05)) at(i);
    if (!near(values[n - 1]!, frames[frames.length - 1]![1], 0.05)) frames.push([100, values[n - 1]!]);
  } else {
    // From each kept sample, as far on as a straight line still passes every sample between.
    const fits = (i: number, j: number) => {
      for (let k = i + 1; k < j; k++) {
        const f = (k - i) / (j - i);
        if (values[k]!.some((v, c) => Math.abs(v - (values[i]![c]! + (values[j]![c]! - values[i]![c]!) * f)) > tol))
          return false;
      }
      return true;
    };
    const jumps = (i: number) => step === 'fade' && !near(values[i]!, values[i - 1]!, 0.2);
    at(0);
    for (let i = 0; i < n - 1;) {
      if (jumps(i + 1)) {
        // Held up to the jump, then the new value at once.
        frames.push([((i + 1) / n) * 100 - 0.01, values[i]!]);
        at(++i);
        continue;
      }
      let j = i + 1;
      while (j + 1 < n && !jumps(j + 1) && fits(i, j + 1)) j++;
      at(j);
      i = j;
    }
    frames.push([100, values[n - 1]!]);
  }
  const rule = `${n1(seconds)}s ${step === true ? 'step-end' : 'linear'} infinite}@keyframes ID{${frames.map(([p, v]) => `${Math.round(p * 100) / 100}%{${fmt(v)}}`).join('')}}`;
  // Parts that move or blink the same way (the pixels of one sprite) share one rule.
  r.memo ??= new Map();
  const had = r.memo.get(rule);
  if (had) return had;
  const id = `g${r.count++}`;
  r.memo.set(rule, id);
  r.css += `.${id}{animation:${id} ${rule.replace('ID', id)}`;
  return id;
}

/** Groups shown only while `on` is true for the sample: one rule each run. */
function shown(r: Rules, seconds: number, on: boolean[]) {
  return track(
    r,
    seconds,
    on.map((v) => [v ? 1 : 0]),
    ([v]) => `opacity:${v}`,
    true
  );
}

/** The scoreboard over the field, as the games draw it (games/board.tsx, games.css): name and score, middle, other. */
function board(
  r: Rules,
  seconds: number,
  t: ColorTokens,
  font: string,
  name: string,
  sides: { score: string[]; middle: string[]; other: string[]; otherScore?: string[] }
) {
  const size = 13;
  // The middle grows to its longest text, about 8 pixels a letter of the mono type.
  const cells = [118, Math.max(56, ...sides.middle.map((m) => m.length * 8 + 16)), 76];
  const width = cells[0]! + cells[1]! + cells[2]!;
  const [x, y, h] = [(SLOT.w - width) / 2, 10, 26];
  // One text for each value it takes; only the current one shows.
  const values = (list: string[], at: number, anchor: string, weight = 700, big = false, fill = t.fg) => {
    const runs: { value: string; on: boolean[] }[] = [];
    list.forEach((v, i) => {
      let run = runs.find((x) => x.value === v);
      if (!run) runs.push((run = { value: v, on: list.map(() => false) }));
      run.on[i] = true;
    });
    return runs
      .map((run, i) => {
        const text = `<text x="${n1(at)}" y="${y + 18}" font-size="${big ? size * 1.25 : size}" font-weight="${weight}" text-anchor="${anchor}" fill="${fill}">${run.value}</text>`;
        if (runs.length === 1) return text;
        return `<g class="w ${shown(r, seconds, run.on)}" opacity="${i ? 0 : 1}">${text}</g>`;
      })
      .join('');
  };
  return (
    `<g font-family="${font}">` +
    `<rect x="${x}" y="${y + 3}" width="${width}" height="${h}" fill="${t.border}"/>` +
    `<rect x="${x}" y="${y}" width="${width}" height="${h}" fill="${t.surface}" stroke="${t.border}" stroke-width="2"/>` +
    `<rect x="${x + cells[0]!}" y="${y + 1}" width="${cells[1]}" height="${h - 2}" fill="${t['surface-2']}"/>` +
    `<rect x="${x}" y="${y}" width="4" height="${h}" fill="${t.accent}"/>` +
    `<rect x="${x + width - 4}" y="${y}" width="4" height="${h}" fill="${t['fg-muted']}"/>` +
    `<text x="${x + 12}" y="${y + 18}" font-size="${size}" font-weight="700" fill="${t.fg}">${name}</text>` +
    values(sides.score, x + cells[0]! - 10, 'end', 700, true) +
    values(sides.middle, x + cells[0]! + cells[1]! / 2, 'middle') +
    (sides.otherScore ? values(sides.otherScore, x + cells[0]! + cells[1]! + 12, 'start', 700, true) : '') +
    values(sides.other, x + width - 12, 'end', 700, false, t['fg-muted']) +
    `</g>`
  );
}

// Football's own colours (football/draw.ts): the goal plate's ink, gold for the computer's goal, blue for yours.
const PLATE = '#1c233b';
const GOLD = '#ffc873';
const BLUE = '#76d4ff';
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** Pixel football: the stadium, both players from the sheet, the ball turning, the goal plate and the board. */
export function football(dark: boolean, t: ColorTokens, font: string, name: string, animate: boolean) {
  const g = README_GAMES.football;
  const r: Rules = { css: '', count: 0 };
  const s = g.track;
  const seconds = s.length / g.fps;
  // The field is 240 by 120 game units; the slot shows its width and the band from y 26, the ground (101) near the foot.
  const k = SLOT.w / 240;
  const top = 26;
  const ground = 101;

  const player = (key: 'p' | 'c') => {
    const [x, y, dir, col, row] = s[0]![key];
    const move = track(
      r,
      seconds,
      s.map((v) => v[key].slice(0, 2)),
      ([x, y]) => `transform:translate(${x}px,${y}px)`
    );
    const face = track(
      r,
      seconds,
      s.map((v) => [v[key][2]!]),
      ([d]) => `transform:scale(${d},1)`,
      true
    );
    const cell = track(
      r,
      seconds,
      s.map((v) => v[key].slice(3, 5)),
      ([c, rw]) => `transform:translate(${-28 * c!}px,${-28 * rw!}px)`,
      true
    );
    const shadow = track(
      r,
      seconds,
      s.map((v) => [v[key][0]!]),
      ([x]) => `transform:translate(${x}px,0)`
    );
    return (
      `<ellipse class="w ${shadow}" transform="translate(${n1(x!)} 0)" cy="${ground + 2}" rx="8" ry="1.5" fill="#06161c" opacity="0.5"/>` +
      `<g class="w ${move}" transform="translate(${n1(x!)} ${n1(y!)})"><g class="w ${face}" transform="scale(${dir} 1)">` +
      `<svg x="-14" y="-28" width="28" height="28" viewBox="0 0 28 28">` +
      `<use class="w ${cell}" transform="translate(${-28 * col!} ${-28 * row!})" href="#f"/>` +
      `</svg></g></g>`
    );
  };

  const [bx, by, bf] = s[0]!.b;
  const ballMove = track(
    r,
    seconds,
    s.map((v) => v.b.slice(0, 2)),
    ([x, y]) => `transform:translate(${x}px,${y}px)`
  );
  const ballTurn = track(
    r,
    seconds,
    s.map((v) => [v.b[2]!]),
    ([f]) => `transform:translate(${-14 * f!}px,0)`,
    true
  );
  const ballShadow = track(
    r,
    seconds,
    s.map((v) => [v.b[0]!]),
    ([x]) => `transform:translate(${x}px,0)`
  );
  const balls = (g.ball.length && Math.max(...s.map((v) => v.b[2]!)) + 1) || 1;
  const ball =
    `<ellipse class="w ${ballShadow}" transform="translate(${n1(bx!)} 0)" cy="${ground + 2}" rx="4.5" ry="1.2" fill="#06161c" opacity="0.4"/>` +
    `<g class="w ${ballMove}" transform="translate(${n1(bx!)} ${n1(by!)})"><svg x="-7" y="-7" width="14" height="14" viewBox="0 0 14 14">` +
    `<image class="w ${ballTurn}" transform="translate(${-14 * bf!} 0)" href="${g.ball}" width="${14 * balls}" height="14" ${PX}/></svg></g>`;

  // The plate over the net that was scored in, for as long as the goal lasts.
  let plates = '';
  for (const side of [-1, 1]) {
    const on = s.map((v) => v.goal && v.last === side);
    if (!on.some(Boolean)) continue;
    const [x0, ink] = side < 0 ? [18, GOLD] : [240 - 62, BLUE];
    plates +=
      `<g class="w ${shown(r, seconds, on)}" opacity="${on[0] ? 1 : 0}">` +
      `<rect x="${x0}" y="54" width="44" height="13" fill="${PLATE}"/><rect x="${x0}" y="54" width="44" height="1" fill="${ink}"/>` +
      `<text x="${x0 + 22}" y="64" font-size="8" font-weight="700" font-family="${font}" text-anchor="middle" fill="${ink}">GOAL!</text></g>`;
  }

  const field =
    `<g transform="translate(0 ${n1(-top * k)}) scale(${n1(k * 1000) / 1000})">` +
    // The sheet once, for both players.
    `<defs><image id="f" href="${g.sheet}" width="112" height="336" ${PX}/></defs>` +
    `<image href="${dark ? g.dark : g.light}" width="240" height="120" ${PX}/>` +
    player('c') +
    player('p') +
    ball +
    plates +
    `</g>`;
  const scoreboard = board(r, seconds, t, font, name, {
    score: s.map((v) => String(v.score)),
    middle: s.map((v) => clock(v.time)),
    other: ['CPU'],
    otherScore: s.map((v) => String(v.cpu))
  });
  return { css: animate ? r.css : '', body: field + scoreboard };
}

/**
 * Each pose of a sheet in its own viewport, shown only while the recording is in it: no geometry changes, so it plays
 * the same in every browser. `id` names the sheet's `<image>` in the clip's defs.
 */
function poses(r: Rules, seconds: number, id: string, rects: readonly (readonly number[])[], at: number[]) {
  return [...new Set(at)]
    .map((p) => {
      const [sx, sy, w, h, ax = w! / 2] = rects[p]!;
      const view = `<svg x="${-ax}" y="${-h!}" width="${w}" height="${h}" viewBox="${sx} ${sy} ${w} ${h}"><use href="#${id}"/></svg>`;
      const on = at.map((v) => v === p);
      return on.every(Boolean) ? view : `<g class="w ${shown(r, seconds, on)}" opacity="${on[0] ? 1 : 0}">${view}</g>`;
    })
    .join('');
}

/** A soft shadow on the ground under `x`, `width(y)` wide: one track for where it is and how wide. */
function shadowOf(
  r: Rules,
  seconds: number,
  at: number[][],
  ground: number,
  width: (y: number) => number,
  alpha: number
) {
  const id = track(
    r,
    seconds,
    at.map(([x, y]) => [x!, width(y!)]),
    ([x, w]) => `transform:translate(${x}px,0) scale(${w},1)`
  );
  const [x, y] = at[0]!;
  return `<ellipse class="w ${id}" transform="translate(${n1(x!)} 0) scale(${n1(width(y!))} 1)" cy="${ground}" rx="1" ry="1.25" fill="#11111b" opacity="${alpha}"/>`;
}

/** Beach volleyball: the beach and net, both players from the sheet, the ball turning, the board. */
export function volleyball(
  dark: boolean,
  t: ColorTokens,
  font: string,
  name: string,
  animate: boolean,
  middle: string
) {
  const g = README_GAMES.volleyball;
  const r: Rules = { css: '', count: 0 };
  const s = g.track;
  const seconds = s.length / g.fps;
  // The whole width of the 240 by 120 beach, from the sky down past the players' feet.
  const k = SLOT.w / 240;
  const height = 108;
  const ground = 101;
  const [pw, ph, bw, bh] = g.sizes;

  // Shadows shrink with height, as in volleyball/draw.ts (there in pixels of the 2x canvas).
  const player = (key: 'p' | 'c') => {
    const at = s.map((v) => v[key]);
    const [x, y, dir] = at[0]!;
    const move = track(
      r,
      seconds,
      at.map((v) => v.slice(0, 2)),
      ([x, y]) => `transform:translate(${x}px,${y}px)`
    );
    const face = track(
      r,
      seconds,
      at.map((v) => [v[2]! < 0 ? -1 : 1]),
      ([d]) => `transform:scale(${d! / 2},0.5)`,
      true
    );
    return (
      shadowOf(r, seconds, at as number[][], ground + 0.6, (y) => Math.max(6, 14 - (ground - y) / 4) / 2, 0.28) +
      `<g class="w ${move}" transform="translate(${n1(x!)} ${n1(y!)})"><g class="w ${face}" transform="scale(${dir! < 0 ? -0.5 : 0.5} 0.5)">` +
      poses(
        r,
        seconds,
        'vp',
        key === 'p' ? g.you : g.cpu,
        at.map((v) => v[3]!)
      ) +
      `</g></g>`
    );
  };

  const balls = s.map((v) => v.b);
  const [bx, by] = balls[0]!;
  const ballMove = track(
    r,
    seconds,
    balls.map((v) => v.slice(0, 2)),
    ([x, y]) => `transform:translate(${x}px,${y}px)`
  );
  const ball =
    shadowOf(r, seconds, balls as number[][], ground + 0.6, (y) => Math.max(3, 9 - (ground - y) / 10) / 2, 0.28) +
    // The sheet's ball is anchored at its foot, drawn half its height lower: its middle on the ball.
    `<g class="w ${ballMove}" transform="translate(${n1(bx!)} ${n1(by!)})"><g transform="scale(0.5) translate(0 10)">` +
    poses(
      r,
      seconds,
      'vb',
      g.ball,
      balls.map((v) => v[2]!)
    ) +
    `</g></g>`;

  const field =
    `<g transform="scale(${n1(k * 1000) / 1000})">` +
    `<defs><image id="vp" href="${g.players}" width="${pw}" height="${ph}" ${PX}/><image id="vb" href="${g.props}" width="${bw}" height="${bh}" ${PX}/></defs>` +
    `<image href="${dark ? g.dark : g.light}" width="240" height="120" ${PX}/>` +
    player('c') +
    player('p') +
    ball +
    `</g>`;
  const scoreboard = board(r, seconds, t, font, name, {
    score: s.map((v) => String(v.score)),
    middle: [middle],
    other: ['CPU'],
    otherScore: s.map((v) => String(v.cpu))
  });
  return { css: animate ? r.css : '', body: field + scoreboard, height: Math.round(height * k) };
}

/**
 * A clip recorded as what the game's own draw() paints (scripts/readme-games/ops.ts): each different rectangle,
 * ellipse or cut of the sheet once, in the order the game paints them, shown only in the samples that have it. Parts
 * shown in the same samples share one group.
 */
function painted(
  r: Rules,
  seconds: number,
  frames: readonly (readonly (readonly (string | number)[])[])[],
  colours: readonly string[],
  sheet: string
) {
  const key = (o: readonly (string | number)[]) => o.join();
  // One order that keeps each sample's own order (a part painted before another stays under it).
  const order: string[] = [];
  const ops = new Map<string, readonly (string | number)[]>();
  const on = new Map<string, boolean[]>();
  frames.forEach((f, i) => {
    let last = -1;
    for (const o of f) {
      const k = key(o);
      if (!on.has(k)) {
        on.set(
          k,
          frames.map(() => false)
        );
        ops.set(k, o);
        order.splice(last + 1, 0, k);
        last++;
      } else last = Math.max(last, order.indexOf(k));
      on.get(k)![i] = true;
    }
  });
  const alpha = (a: number) => (a < 1 ? ` opacity="${a}"` : '');
  const draw = (o: readonly (string | number)[]) => {
    const [kind, ...v] = o as [string, ...number[]];
    if (kind === 'r')
      return `<rect x="${v[0]}" y="${v[1]}" width="${v[2]}" height="${v[3]}" fill="${colours[v[4]!]}"${alpha(v[5]!)}/>`;
    if (kind === 'e')
      return `<ellipse cx="${v[0]}" cy="${v[1]}" rx="${v[2]}" ry="${v[3]}" fill="${colours[v[4]!]}"${alpha(v[5]!)}/>`;
    const [sx, sy, sw, sh, x, y, w, h, flip, a] = v as number[];
    const cut = `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${sx} ${sy} ${sw} ${sh}" preserveAspectRatio="none"${alpha(a!)}><use href="#${sheet}"/></svg>`;
    return flip ? `<g transform="matrix(-1 0 0 1 ${n1(2 * x! + w!)} 0)">${cut}</g>` : cut;
  };
  let body = '';
  for (let i = 0; i < order.length;) {
    const mask = on.get(order[i]!)!;
    const same = mask.join();
    let group = '';
    for (; i < order.length && on.get(order[i]!)!.join() === same; i++) group += draw(ops.get(order[i]!)!);
    body += mask.every(Boolean)
      ? group
      : `<g class="w ${shown(r, seconds, mask)}" opacity="${mask[0] ? 1 : 0}">${group}</g>`;
  }
  return body;
}

/** Pixel cricket: the ground, every player from the sheet, the ball and the board, as the game paints them. */
export function cricket(
  dark: boolean,
  t: ColorTokens,
  font: string,
  name: string,
  animate: boolean,
  words: { balls: string; ball: string; need: string }
) {
  const g = README_GAMES.cricket;
  const r: Rules = { css: '', count: 0 };
  const seconds = g.track.length / g.fps;
  const [w, h] = g.size;
  const k = SLOT.w / w!;
  const field =
    `<g transform="scale(${n1(k * 1000) / 1000})">` +
    `<defs><image id="ck" href="${g.sheet}" width="${g.sheetSize[0]}" height="${g.sheetSize[1]}"/></defs>` +
    `<image href="${dark ? g.dark : g.light}" width="${w}" height="${h}"/>` +
    painted(r, seconds, g.track, g.colours, 'ck') +
    `</g>`;
  const scoreboard = board(r, seconds, t, font, name, {
    score: g.board.map((v) => v.score),
    middle: g.board.map((v) => (v.left === 1 ? words.ball : words.balls).replace('{n}', String(v.left))),
    other: g.board.map((v) => words.need.replace('{n}', String(v.need)))
  });
  // A still clip has no rules, so a part's delay would be a word for nothing: left out.
  const body = animate ? field : field.replace(/ style="animation-delay:[\d.]+s"/g, '');
  return { css: animate ? r.css : '', body: body + scoreboard, height: Math.round(h! * k) };
}

type Sample = readonly (string | number)[];
/** A part followed through the samples: where it is in each sample it is painted in ([x, y, alpha, sample]). */
type Chain = { shape: number; clip: string; at: number[][] };

/**
 * Follows each painted shape from sample to sample: the same shape (and clip) near where it was heading is the same
 * part, moved. A part may miss a few samples (a blink) and still be the same part. Returns the parts in the order
 * the game paints them.
 */
function follow(frames: readonly (readonly Sample[])[]) {
  const reach = 24;
  const gap = 8;
  const order: Chain[] = [];
  const all: Chain[] = [];
  frames.forEach((frame, t) => {
    const open = all.filter((c) => c.at[c.at.length - 1]![3]! >= t - gap);
    const pairs: [number, Chain, number][] = [];
    frame.forEach((p, i) => {
      for (const c of open) {
        if (c.shape !== p[0] || c.clip !== (p[4] ?? '')) continue;
        const last = c.at[c.at.length - 1]!;
        const before = c.at[c.at.length - 2];
        // Where it is heading: on along its last move, when that move was from the sample just before.
        const go = before && before[3] === last[3]! - 1 ? [last[0]! - before[0]!, last[1]! - before[1]!] : [0, 0];
        const steps = t - last[3]!;
        const d = Math.hypot(Number(p[1]) - last[0]! - go[0]! * steps, Number(p[2]) - last[1]! - go[1]! * steps);
        if (d <= reach) pairs.push([i, c, d + (steps - 1) * 0.5]);
      }
    });
    pairs.sort((a, b) => a[2] - b[2]);
    const got = new Map<number, Chain>();
    const used = new Set<Chain>();
    for (const [i, c] of pairs) {
      if (got.has(i) || used.has(c)) continue;
      got.set(i, c);
      used.add(c);
    }
    let last = -1;
    frame.forEach((p, i) => {
      let c = got.get(i);
      if (!c) {
        c = { shape: Number(p[0]), clip: String(p[4] ?? ''), at: [] };
        all.push(c);
        // A new part goes just after the part painted before it, to keep the game's order.
        order.splice(last + 1, 0, c);
        last++;
      } else last = Math.max(last, order.indexOf(c));
      c.at.push([Number(p[1]), Number(p[2]), Number(p[3]), t]);
    });
  });
  return order;
}

/**
 * Parts that move together (a layer of the scene, the things running past) share one move. A profile is that move:
 * where the layer is in each sample. A part takes the profile it keeps the same distance from (within a pixel: the
 * game paints on whole pixels), and the profile tells where the part is while it is not painted: off the field, as it
 * scrolls in or out. Returns each part's place and alpha in every sample, and its profile (-1 for none).
 */
function layers(chains: Chain[], n: number, view: { w: number; h: number }, box: readonly number[][]) {
  const slack = 1.1;
  const profiles: (number[] | undefined)[][] = [];
  const owner = new Map<Chain, { p: number; dx: number; dy: number }>();
  for (const c of [...chains].sort((a, b) => b.at.length - a.at.length)) {
    if (c.at.length < 2 || c.at.every((v) => v[0] === c.at[0]![0] && v[1] === c.at[0]![1])) continue;
    let found: { p: number; dx: number; dy: number } | undefined;
    for (let p = 0; p < profiles.length && !found; p++) {
      const ref = profiles[p]!;
      const off = c.at.filter((v) => ref[v[3]!]).map((v) => [v[0]! - ref[v[3]!]![0]!, v[1]! - ref[v[3]!]![1]!]);
      if (off.length < Math.min(3, c.at.length)) continue;
      const xs = off.map((o) => o[0]!);
      const ys = off.map((o) => o[1]!);
      if (Math.max(...xs) - Math.min(...xs) > slack || Math.max(...ys) - Math.min(...ys) > slack) continue;
      const mid = (v: number[]) => Math.round(((Math.max(...v) + Math.min(...v)) / 2) * 10) / 10;
      found = { p, dx: mid(xs), dy: mid(ys) };
    }
    if (!found) found = { p: profiles.push(Array.from({ length: n })) - 1, dx: 0, dy: 0 };
    const ref = profiles[found.p]!;
    for (const v of c.at) ref[v[3]!] ??= [v[0]! - found.dx, v[1]! - found.dy];
    owner.set(c, found);
  }
  // Where no part of the layer was painted: on the line between the samples around it, or on along the last step.
  for (const ref of profiles) {
    const known = ref.flatMap((v, t) => (v ? [t] : []));
    for (let t = 0; t < n; t++) {
      if (ref[t]) continue;
      const a = known.filter((k) => k < t).pop();
      const b = known.find((k) => k > t);
      const [i, j] =
        a === undefined ? [b!, known[1] ?? b!] : b === undefined ? [known[known.length - 2] ?? a, a] : [a, b];
      const f = i === j ? 0 : (t - i) / (j - i);
      ref[t] = [0, 1].map((d) => ref[i]![d]! + (ref[j]![d]! - ref[i]![d]!) * f);
    }
  }
  // Parts alike that sit close together (the windows of a tower) can swap in the follow. A layer of three or more
  // parts takes them back one sample at a time: the same shape at the same distance from the layer, in three or more
  // samples, is one part.
  const size = new Map<number, number>();
  for (const o of owner.values()) size.set(o.p, (size.get(o.p) ?? 0) + 1);
  const big = [...size].filter(([, k]) => k >= 3).map(([p]) => p);
  const loose = (c: Chain) =>
    c.at.length > 1 &&
    !(owner.has(c) && size.get(owner.get(c)!.p)! >= 3) &&
    (owner.has(c) || c.at.some((v) => v[0] !== c.at[0]![0] || v[1] !== c.at[0]![1]));
  type Bin = { key: string; p: number; at: number[][]; frames: Set<number>; from: number; c: Chain };
  const bins = new Map<string, Bin>();
  chains.forEach((c, i) => {
    if (!loose(c)) return;
    for (const v of c.at)
      for (const p of big) {
        const r = profiles[p]![v[3]!]!;
        const [ox, oy] = [Math.round(v[0]! - r[0]!), Math.round(v[1]! - r[1]!)];
        const key = `${c.shape}|${c.clip}|${p}|${ox}|${oy}`;
        const b = bins.get(key) ?? { key, p, at: [], frames: new Set<number>(), from: i, c };
        bins.set(key, b);
        b.at.push(v);
        b.frames.add(v[3]!);
        b.from = Math.min(b.from, i);
      }
  });
  // A bin and its neighbour a pixel off are one part when they never share a sample (whole pixels round both ways).
  for (const b of bins.values()) {
    if (!bins.has(b.key)) continue;
    const [s, cl, p, ox, oy] = b.key.split('|');
    for (const [dx, dy] of [
      [1, 0],
      [0, 1],
      [1, 1],
      [1, -1]
    ]) {
      const k = `${s}|${cl}|${p}|${+ox! + dx!}|${+oy! + dy!}`;
      const o = bins.get(k);
      if (!o || [...o.frames].some((t) => b.frames.has(t))) continue;
      b.at.push(...o.at);
      o.frames.forEach((t) => b.frames.add(t));
      b.from = Math.min(b.from, o.from);
      bins.delete(k);
    }
  }
  // Each sample goes to the bin that holds it in the most samples.
  const best = new Map<number[], Bin>();
  for (const b of bins.values())
    if (b.frames.size >= 3) for (const v of b.at) if ((best.get(v)?.frames.size ?? 0) < b.frames.size) best.set(v, b);
  const parts = new Map<Bin, number[][]>();
  const busy = new Set<string>();
  for (const [v, b] of best) {
    if (busy.has(`${b.key}@${v[3]}`)) continue;
    busy.add(`${b.key}@${v[3]}`);
    if (!parts.has(b)) parts.set(b, []);
    parts.get(b)!.push(v);
  }
  const list: Chain[] = [];
  const at = new Map<number, Chain[]>();
  for (const [b, vs] of parts) {
    if (vs.length < 3) continue;
    vs.sort((u, v) => u[3]! - v[3]!);
    const c: Chain = { shape: b.c.shape, clip: b.c.clip, at: vs };
    const r = profiles[b.p]!;
    const xs = vs.map((v) => v[0]! - r[v[3]!]![0]!);
    const ys = vs.map((v) => v[1]! - r[v[3]!]![1]!);
    const mid = (v: number[]) => Math.round(((Math.max(...v) + Math.min(...v)) / 2) * 10) / 10;
    owner.set(c, { p: b.p, dx: mid(xs), dy: mid(ys) });
    at.set(b.from, [...(at.get(b.from) ?? []), c]);
  }
  const taken = new Set([...parts].filter(([, vs]) => vs.length >= 3).flatMap(([, vs]) => vs));
  chains.forEach((c, i) => {
    list.push(...(at.get(i) ?? []));
    if (!loose(c)) return list.push(c);
    const left = c.at.filter((v) => !taken.has(v));
    if (left.length === c.at.length) list.push(c);
    else if (left.length) list.push({ shape: c.shape, clip: c.clip, at: left });
  });
  return list.map((c) => {
    const o = owner.get(c);
    const seen = new Map(c.at.map((v) => [v[3]!, v]));
    const where: number[][] = [];
    const alpha: number[] = [];
    for (let t = 0; t < n; t++) {
      const v = seen.get(t);
      if (o) {
        const [x, y] = [profiles[o.p]![t]![0]! + o.dx, profiles[o.p]![t]![1]! + o.dy];
        where.push([Math.round(x * 10) / 10, Math.round(y * 10) / 10]);
        // Well off the field (the recorder left it out there) it may as well show: the slot cuts it.
        const [x0, x1, y0, y1] = box[c.shape]!;
        const off = x + x1! < -24 || x + x0! > view.w + 24 || y + y1! < -24 || y + y0! > view.h + 24;
        alpha.push(v ? v[2]! : off ? c.at[0]![2]! : 0);
        continue;
      }
      const near = v ?? c.at.reduce((a, b) => (Math.abs(b[3]! - t) < Math.abs(a[3]! - t) ? b : a));
      where.push([near[0]!, near[1]!]);
      alpha.push(v ? v[2]! : 0);
    }
    return { c, p: o?.p ?? -1, where, alpha };
  });
}

/**
 * A clip recorded as SVG parts (scripts/readme-games/svg.ts). A shape used more than once is written once and used
 * by its id. Parts in a row (in the order the game paints them) that move and show together share one group with one
 * move and one blink; parts painted in one sample only show in that sample's group.
 */
type Clip = { shapes: readonly string[]; track: readonly (readonly Sample[])[]; defs: string };
/** Each recording's groups and rules, in the game's own sentinel colours: the same for every card, so made once. */
const made = new WeakMap<Clip, { svg: string; css: string; count: number }>();

function moving(r: Rules, seconds: number, clip: Clip, view: { w: number; h: number }, paint: (svg: string) => string) {
  // The cache holds rules numbered from g0, so only a clip drawn first in its card may use it.
  if (r.count || r.css) return paint(groups(r, seconds, clip, view));
  let had = made.get(clip);
  if (!had) {
    const own: Rules = { css: '', count: 0 };
    had = { svg: groups(own, seconds, clip, view), css: own.css, count: own.count };
    made.set(clip, had);
  }
  r.css = had.css;
  r.count = had.count;
  // A rule made after this one is new: the memo of the cached rules is not kept.
  r.memo = undefined;
  return paint(had.svg);
}

function groups(r: Rules, seconds: number, clip: Clip, view: { w: number; h: number }) {
  const paint = (svg: string) => svg;
  const n = clip.track.length;
  const chains = follow(clip.track);
  const uses = new Map<number, number>();
  for (const c of chains) uses.set(c.shape, (uses.get(c.shape) ?? 0) + 1);
  let defs = '';
  const shapes = clip.shapes.map((svg, i) => {
    if ((uses.get(i) ?? 0) < 2) return paint(svg);
    defs += paint(svg).replace(/^<(\w+)/, `<$1 id="p${i}"`);
    return '';
  });
  const at = (shape: number, x: number, y: number, more = '') =>
    shapes[shape]
      ? `<g transform="translate(${x} ${y})"${more}>${shapes[shape]}</g>`
      : `<use href="#p${shape}" x="${x}" y="${y}"${more}/>`;
  // Parts painted in one sample only (a body that changes shape each sample) share one rule: each sample's group
  // shows for its own slice of the loop, by its delay.
  const once = new Map<number, string>();
  const slot = (t: number) => `@@${t}@@`;
  let body = '';
  type Run = { p: number; clip: string; alpha: number[]; move: number[][]; parts: string };
  let run: Run | undefined;
  const flush = () => {
    if (!run) return;
    let g = run.parts;
    const a0 = run.alpha[0]!;
    if (run.alpha.some((a) => a !== a0)) {
      // Only blinks: a step rule, one keyframe a change; a fade too: a linear rule.
      const fades = run.alpha.some((a, i) => i && a !== run!.alpha[i - 1] && Math.abs(a - run!.alpha[i - 1]!) <= 0.2);
      const id = track(
        r,
        seconds,
        run.alpha.map((a) => [a]),
        ([a]) => `opacity:${a}`,
        fades ? 'fade' : true,
        0.03
      );
      g = `<g class="w ${id}" opacity="${a0}">${g}</g>`;
    } else if (a0 < 1) g = `<g opacity="${a0}">${g}</g>`;
    if (run.move.some(([x, y]) => x || y)) {
      const id = track(r, seconds, run.move, ([x, y]) => `transform:translate(${n1(x!)}px,${n1(y!)}px)`, false, 0.25);
      g = `<g class="w ${id}">${g}</g>`;
    }
    body += run.clip ? `<g clip-path="url(#${run.clip})">${g}</g>` : g;
    run = undefined;
  };
  // Each shape's box from its first point, from the points in it (a sprite's own points are near 0 0).
  const box = clip.shapes.map((svg) => {
    const xs = [0];
    const ys = [0];
    for (const [, x, y] of svg.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)) {
      xs.push(+x!);
      ys.push(+y!);
    }
    return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  });
  const L = layers(chains, n, view, box);
  for (const { c, p, where, alpha } of L) {
    if (c.at.length === 1) {
      flush();
      const [x, y, a, t] = c.at[0]!;
      if (!once.has(t!)) body += slot(t!);
      const part = at(c.shape, x!, y!, a! < 1 ? ` opacity="${a}"` : '');
      once.set(t!, (once.get(t!) ?? '') + (c.clip ? `<g clip-path="url(#${c.clip})">${part}</g>` : part));
      continue;
    }
    const [x0, y0] = where[0]!;
    const move = where.map(([x, y]) => [Math.round((x! - x0!) * 10) / 10, Math.round((y! - y0!) * 10) / 10]);
    const still = move.every(([x, y]) => !x && !y);
    const fits =
      run &&
      run.clip === c.clip &&
      run.alpha.join() === alpha.join() &&
      (still ? run.move.every(([x, y]) => !x && !y) : run.p === p && p >= 0);
    if (!fits) {
      flush();
      run = { p, clip: c.clip, alpha, move, parts: '' };
    }
    run!.parts += at(c.shape, x0!, y0!);
  }
  flush();
  if (once.size) {
    const id = `g${r.count++}`;
    r.css += `.${id}{animation:${id} ${n1(seconds)}s step-end infinite}@keyframes ${id}{0%{opacity:1}${Math.round(10000 / n) / 100}%{opacity:0}}`;
    body = body.replace(/@@(\d+)@@/g, (_, t: string) => {
      const delay = Math.round((+t / n) * seconds * 1000) / 1000;
      return `<g class="w ${id}" opacity="${+t ? 0 : 1}"${+t ? ` style="animation-delay:${delay}s"` : ''}>${once.get(+t)}</g>`;
    });
  }
  return `<defs>${paint(clip.defs)}${defs}</defs>` + body;
}

/** The letters the name forge forges (anvil/rules.ts letters()): letters and numbers, 3 to 12. */
function forged(name: string) {
  const seg = typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter() : null;
  const all = seg ? [...seg.segment(name)].map((s) => s.segment) : [...name];
  const kept = all.filter((c) => /[\p{L}\p{N}]/u.test(c)).slice(0, 12);
  if (!kept.length) return ['*', '*', '*'];
  return Array.from({ length: Math.max(3, kept.length) }, (_, i) => kept[i % kept.length]!);
}

/**
 * The name forge's clip with the person's name on the plate. It was recorded with 12 stand-in letters (U+E000 on),
 * one plate slot (30 units) each round the middle (x 200): the name's letters take the first slots, moved to where
 * the game puts a name that long (right to left for a right-to-left name), with the line under the lit letter.
 */
function plate(clip: Clip, name: string): Clip {
  const letters = forged(name);
  const n = letters.length;
  const rtl = letters.some((l) => /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefe]/.test(l));
  const was = (i: number) => 200 + (i - 5.5) * 30;
  const now = (i: number) => 200 + ((rtl ? n - 1 - i : i) - (n - 1) / 2) * 30;
  const esc = (c: string) => c.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const slotOf = (svg: string) => {
    const m = /[\ue000-\ue00b]/.exec(svg);
    return m ? m[0].charCodeAt(0) - 0xe000 : -1;
  };
  const shapes = clip.shapes.map((svg) => {
    const i = slotOf(svg);
    return i < 0 ? svg : i < n ? svg.replace(/[\ue000-\ue00b]/, esc(letters[i]!)) : '';
  });
  const line = clip.shapes.findIndex((svg) => svg.startsWith('<path d="M0 0L18 0L18 2L0 2Z"'));
  const track = clip.track.map((frame) =>
    frame.flatMap((p) => {
      const shape = Number(p[0]);
      // The line under the lit letter: 18 units wide, centred under its slot.
      const i = shape === line ? Math.round((Number(p[1]) + 9 - 200) / 30 + 5.5) : slotOf(clip.shapes[shape]!);
      if (i < 0) return [p];
      if (i >= n) return [];
      return [[p[0]!, Math.round((Number(p[1]) + now(i) - was(i)) * 10) / 10, ...p.slice(2)]];
    })
  );
  return { shapes, track, defs: clip.defs };
}

/**
 * A hero game that paints in the page's colours (runner, snake, fold, anvil): what it painted, in the card's own
 * colours and fonts, and the frame's scoreboard with the score.
 */
export function themedGame(
  id: 'snake' | 'runner' | 'fold' | 'anvil',
  dark: boolean,
  t: ColorTokens,
  fonts: { mono: string; body: string; display: string },
  name: string,
  animate: boolean,
  scoreWord: string
) {
  const g = README_GAMES[id];
  const r: Rules = { css: '', count: 0 };
  const clip = id === 'anvil' ? plate(dark ? g.dark : g.light, name) : dark ? g.dark : g.light;
  const seconds = clip.track.length / g.fps;
  const [w, h] = g.view;
  const k = SLOT.w / w!;
  const tokens = g.tokens as Record<string, keyof ColorTokens>;
  const paint = (svg: string) =>
    svg
      .replace(/#[0-9a-f]{6}/g, (c) => (tokens[c] ? t[tokens[c]] : c))
      .replace(/pf-(mono|body|display)/g, (_, f: 'mono' | 'body' | 'display') => fonts[f].replace(/"/g, "'"));
  const field = `<g transform="scale(${n1(k * 1000) / 1000})">${moving(r, seconds, clip, { w: w!, h: h! }, paint)}</g>`;
  const scoreboard = board(r, seconds, t, fonts.mono, name, {
    score: [],
    middle: g.score.map((v) => `${scoreWord} ${v}`),
    other: []
  });
  // A still clip has no rules, so a part's delay would be a word for nothing: left out.
  const body = animate ? field : field.replace(/ style="animation-delay:[\d.]+s"/g, '');
  return { css: animate ? r.css : '', body: body + scoreboard, height: Math.round(h! * k) };
}

/** The first letter of a name already written for XML: an entity such as `&amp;` is one letter. */
const firstLetter = (name: string) => name.trim().match(/^&[^;]+;|^./u)?.[0] ?? '';

/**
 * The game's CSS colours (`var(--studio-tile-1, var(--accent))`) as the card's own: the theme's own variable where it
 * has one (Studio's tiles, in `vars`), else the page tone after the comma.
 */
const tokenColours = (svg: string, t: ColorTokens, vars: Record<string, string>) =>
  svg
    .replace(/var\(--(studio-tile-\d), (var\(--[a-z0-9-]+\))\)/g, (_, k: string, page: string) => vars[k] ?? page)
    .replace(/var\(--([a-z0-9-]+)\)/g, (c, k: string) => t[k as keyof ColorTokens] ?? c);

/**
 * Pairs as the game draws it (pairs.tsx, games.css): two rows of eight tiles under the scoreboard, the back with the
 * person's first letter, the face with its pixel picture in the accent, played by the recorded bot.
 */
export function pairs(t: ColorTokens, font: string, name: string, animate: boolean, word: string) {
  const g = README_GAMES.pairs;
  const r: Rules = { css: '', count: 0 };
  const seconds = g.track.length / g.fps;
  const [h, top, side, gap] = [244, 48, 8, 4];
  const tw = (SLOT.w - 2 * side - 7 * gap) / 8;
  const th = (h - top - side - gap) / 2;
  const px = (th * 0.6) / 5;
  const letter = firstLetter(name);
  const tiles = g.tiles.map((glyph, i) => {
    const [x, y] = [side + (i % 8) * (tw + gap), top + Math.floor(i / 8) * (th + gap)];
    const tile = (fill: string) =>
      `<rect x="${n1(x + 0.5)}" y="${n1(y + 0.5)}" width="${n1(tw - 1)}" height="${n1(th - 1)}" rx="4" fill="${fill}" stroke="${t['fg-muted']}"/>`;
    const back =
      tile(t['surface-2']) +
      `<text x="${n1(x + tw / 2)}" y="${n1(y + th / 2 + 5)}" font-size="16" font-weight="600" text-anchor="middle" fill="${t['fg-muted']}">${letter}</text>`;
    const [gx, gy] = [x + (tw - 5 * px) / 2, y + (th - 5 * px) / 2];
    const rows = (g.glyphs as Record<string, readonly string[]>)[glyph]!;
    const d = rows
      .flatMap((row, ry) =>
        [...row].map((c, rx) =>
          c === 'x' ? `M${n1(gx + rx * px)} ${n1(gy + ry * px)}h${n1(px)}v${n1(px)}h${n1(-px)}z` : ''
        )
      )
      .join('');
    const face = tile(t.bg) + `<path d="${d}" fill="${t.accent}" shape-rendering="crispEdges"/>`;
    const on = g.track.map((bits) => (bits & (1 << i)) !== 0);
    // A tile never turned in the clip is only its back.
    if (!on.some(Boolean)) return back;
    return back + `<g class="w ${shown(r, seconds, on)}" opacity="${on[0] ? 1 : 0}">${face}</g>`;
  });
  const field = `<rect width="${SLOT.w}" height="${h}" fill="${t.bg}"/><g font-family="${font}">${tiles.join('')}</g>`;
  const scoreboard = board(r, seconds, t, font, name, {
    score: [],
    middle: g.score.map((v) => `${word} ${v}`),
    other: []
  });
  return { css: animate ? r.css : '', body: field + scoreboard, height: h };
}

/**
 * The poster puzzle as the game draws it (blocks/game.tsx, games.css): nine crops of the poster in a 3 by 3 grid,
 * each with its number, the picked place outlined, swapped by the recorded bot until the poster is whole.
 */
export function blocks(
  t: ColorTokens,
  font: string,
  name: string,
  animate: boolean,
  word: string,
  vars: Record<string, string>
) {
  const g = README_GAMES.blocks;
  const r: Rules = { css: '', count: 0 };
  const seconds = g.track.length / g.fps;
  const [h, top, side, gap, wide] = [244, 48, 8, 4, 480];
  const x0 = (SLOT.w - wide) / 2 + side;
  const cw = (wide - 2 * side - 2 * gap) / 3;
  const ch = (h - top - side - 2 * gap) / 3;
  const place = (p: number) => [x0 + (p % 3) * (cw + gap), top + Math.floor(p / 3) * (ch + gap)] as const;
  const art = tokenColours(g.art, t, vars);
  const first = g.track[0]!;
  const pieces = Array.from({ length: 9 }, (_, piece) => {
    const at = g.track.map((s) => place(s.indexOf(piece)));
    const [x, y] = at[0]!;
    const inner =
      `<svg width="${n1(cw)}" height="${n1(ch)}" viewBox="${(piece % 3) * 100} ${Math.floor(piece / 3) * 100} 100 100" preserveAspectRatio="none">${art}</svg>` +
      `<rect x="0.5" y="0.5" width="${n1(cw - 1)}" height="${n1(ch - 1)}" rx="4" fill="none" stroke="${t['fg-muted']}"/>` +
      `<rect x="4" y="4" width="${String(piece + 1).length * 8 + 8}" height="18" rx="4" fill="${t.bg}"/>` +
      `<text x="8" y="17" font-size="13" fill="${t.fg}">${piece + 1}</text>`;
    const id = track(
      r,
      seconds,
      at.map(([ax, ay]) => [ax - x, ay - y]),
      ([dx, dy]) => `transform:translate(${n1(dx!)}px,${n1(dy!)}px)`,
      true
    );
    return `<g class="w ${id}"><g transform="translate(${n1(x)} ${n1(y)})">${inner}</g></g>`;
  });
  // The picked place: the focus ring the game draws, 3 wide and 2 out.
  const rings = Array.from({ length: 9 }, (_, p) => {
    const on = g.track.map((s) => s[9] === p);
    if (!on.some(Boolean)) return '';
    const [x, y] = place(p);
    return `<g class="w ${shown(r, seconds, on)}" opacity="${first[9] === p ? 1 : 0}"><rect x="${n1(x - 3.5)}" y="${n1(y - 3.5)}" width="${n1(cw + 7)}" height="${n1(ch + 7)}" rx="6" fill="none" stroke="${t.focus}" stroke-width="3"/></g>`;
  });
  const field = `<rect width="${SLOT.w}" height="${h}" fill="${t.bg}"/><g font-family="${font}">${pieces.join('')}${rings.join('')}</g>`;
  const scoreboard = board(r, seconds, t, font, name, {
    score: [],
    middle: g.track.map((s) => `${word} ${s[10]}`),
    other: []
  });
  return { css: animate ? r.css : '', body: field + scoreboard, height: h };
}
