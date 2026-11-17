import type { ComponentType, ReactNode } from 'react';
import { PIXEL_BACKGROUNDS, PIXEL_COVERS, PIXEL_ICONS, PIXEL_PORTRAITS } from './pixel-pack';
import { PIXEL_SCENES } from './pixel-scenes';
import { LANDSCAPES } from './landscapes';

/*
 * Built-in pictures, drawn in-repo so a new site has an image at once. Like a photo, the person keeps
 * fixed colours in light and dark; only the backdrop and the shirt follow the palette.
 * Letters map to colours in PIXEL_FILL. The pixel pack's rows are in pixel-pack.ts.
 */
export const PIXEL_FILL: Record<string, string> = {
  // Palette colours: every picture may use these.
  b: 'var(--surface-2)',
  u: 'var(--surface)',
  w: 'var(--bg)',
  f: 'var(--fg)',
  q: 'var(--fg-muted)',
  l: 'var(--border)',
  c: 'var(--accent)',
  h: 'var(--accent-fg)',
  // Fixed colours: portraits only (hair, eyes, skin, mouth).
  o: '#2b1d16',
  n: '#6b4226',
  r: '#b5502a',
  y: '#e3c16f',
  g: '#b4b4b4',
  e: '#1a1210',
  s: '#f1c8a0',
  t: '#d9a066',
  d: '#8d5524',
  m: '#c4655a'
};

// prettier-ignore
const DEV = [
  'bbbbbbbbbbbbbbbb',
  'bbbbbooooooobbbb',
  'bbbboooooooooobb',
  'bbbooooooooooobb',
  'bbboosssssssoobb',
  'bbbosssssssssobb',
  'bbbossesssessobb',
  'bbbossesssessobb',
  'bbbosssssssssobb',
  'bbbbssssmmsssbbb',
  'bbbbbsssssssbbbb',
  'bbbbbbbsssbbbbbb',
  'bbbbcccccccccbbb',
  'bbbccccchccccccb',
  'bbcccccchccccccb',
  'bccccccchccccccc'
];

/** Merges each row into runs of one colour, so a 16x16 picture is a few dozen rects, not 256. */
export function pixelRuns(rows: string[]) {
  const runs: { x: number; y: number; w: number; c: string }[] = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const c = row[x]!;
      let w = 1;
      while (row[x + w] === c) w++;
      if (c !== '.') runs.push({ x, y, w, c });
      x += w;
    }
  });
  return runs;
}

/** A pixel picture. `slice` crops a wide one to fill its box, like a photo. */
function pixelArt(rows: string[], slice = false): ComponentType<{ label: string; className?: string }> {
  const runs = pixelRuns(rows);
  return function PixelArt({ label, className }) {
    return (
      <svg
        className={className}
        viewBox={`0 0 ${rows[0]!.length} ${rows.length}`}
        preserveAspectRatio={slice ? 'xMidYMid slice' : undefined}
        role={label ? 'img' : undefined}
        aria-label={label || undefined}
        aria-hidden={label ? undefined : true}
        shapeRendering="crispEdges"
      >
        {runs.map((r) => (
          <rect key={`${r.x}-${r.y}`} x={r.x} y={r.y} width={r.w} height={1} style={{ fill: PIXEL_FILL[r.c] }} />
        ))}
      </svg>
    );
  };
}

type Builtin = ComponentType<{ label: string; className?: string; src?: string }>;

/** A picture made of a few shapes in palette colours. `slice` crops it to fill its box from the top, like a photo. */
function drawing(width: number, height: number, shapes: ReactNode, slice = false): Builtin {
  return function Drawing({ label, className }) {
    return (
      <svg
        className={className}
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio={slice ? 'xMidYMin slice' : undefined}
        role={label ? 'img' : undefined}
        aria-label={label || undefined}
        aria-hidden={label ? undefined : true}
      >
        {shapes}
      </svg>
    );
  };
}

const fill = (token: string) => ({ fill: `var(--${token})` });

/** Abstract marks for the invented demo companies. They are not the logo of any real company. */
const MARKS: Record<string, Builtin> = {
  'mark-triangle': drawing(
    24,
    24,
    <>
      <rect width="24" height="24" style={fill('accent')} />
      <path d="M12 5 19 18H5Z" style={fill('accent-fg')} />
    </>
  ),
  'mark-compass': drawing(
    24,
    24,
    <>
      <rect width="24" height="24" style={fill('fg')} />
      <path d="M12 3 15 12 12 21 9 12Z" style={fill('bg')} />
      <path d="M3 12 12 10.5 21 12 12 13.5Z" style={fill('accent')} />
    </>
  ),
  'mark-rings': drawing(
    24,
    24,
    <>
      <rect width="24" height="24" style={fill('surface-2')} />
      <circle cx="12" cy="12" r="8" style={fill('accent')} />
      <circle cx="12" cy="12" r="5" style={fill('surface-2')} />
      <circle cx="12" cy="12" r="2.5" style={fill('fg')} />
    </>
  ),
  'mark-bars': drawing(
    24,
    24,
    <>
      <rect width="24" height="24" style={fill('surface-2')} />
      <rect x="5" y="12" width="3.5" height="7" style={fill('fg')} />
      <rect x="10.25" y="8" width="3.5" height="11" style={fill('accent')} />
      <rect x="15.5" y="5" width="3.5" height="14" style={fill('fg')} />
    </>
  ),
  // Twice as wide, for a school's full mark.
  'mark-school': drawing(
    48,
    24,
    <>
      <rect width="48" height="24" style={fill('surface-2')} />
      <path d="M12 6 22 11 12 16 2 11Z" style={fill('accent')} />
      <rect x="26" y="8" width="18" height="3" style={fill('fg')} />
      <rect x="26" y="13" width="12" height="3" style={fill('fg-muted')} />
    </>
  )
};

/** A made-up web page, as the picture of a demo project: a top bar, a headline and blocks in the given layout. */
function cover(blocks: [x: number, y: number, w: number, h: number, token: string][]): Builtin {
  return drawing(
    1200,
    675,
    <>
      <rect width="1200" height="675" style={fill('surface-2')} />
      <rect width="1200" height="64" style={fill('surface')} />
      <rect x="40" y="22" width="120" height="20" rx="4" style={fill('accent')} />
      <rect x="880" y="24" width="70" height="16" rx="4" style={fill('border')} />
      <rect x="980" y="24" width="70" height="16" rx="4" style={fill('border')} />
      <rect x="1080" y="18" width="80" height="28" rx="6" style={fill('fg')} />
      {blocks.map(([x, y, w, h, token]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} rx="10" style={fill(token)} />
      ))}
    </>,
    true
  );
}

const COVERS: Record<string, Builtin> = {
  'cover-landing': cover([
    [40, 120, 560, 56, 'fg'],
    [40, 200, 420, 22, 'fg-muted'],
    [40, 236, 360, 22, 'fg-muted'],
    [40, 296, 160, 48, 'accent'],
    [680, 110, 480, 300, 'accent'],
    [40, 460, 350, 180, 'surface'],
    [425, 460, 350, 180, 'surface'],
    [810, 460, 350, 180, 'surface']
  ]),
  'cover-dashboard': cover([
    [40, 100, 220, 540, 'surface'],
    [300, 100, 270, 130, 'surface'],
    [595, 100, 270, 130, 'accent'],
    [890, 100, 270, 130, 'surface'],
    [300, 260, 560, 380, 'surface'],
    [890, 260, 270, 380, 'fg']
  ]),
  'cover-shop': cover([
    [40, 100, 1120, 200, 'accent'],
    [40, 330, 260, 300, 'surface'],
    [326, 330, 260, 300, 'surface'],
    [612, 330, 260, 300, 'surface'],
    [898, 330, 262, 300, 'surface']
  ])
};

const pixels = (set: Record<string, string[]>, slice = false) =>
  Object.fromEntries(Object.entries(set).map(([id, rows]) => [id, pixelArt(rows, slice)]));

/** Each scene's picture as a WebP data URL, by its id. */
export const SCENE_DATA: Record<string, string> = { ...PIXEL_SCENES, ...LANDSCAPES };

/** Where a built site keeps a scene's picture, beside index.html (written by the site's `scenes/[file]` route). */
export const sceneFile = (id: string) => `scenes/${id}.webp`;

// Without `src` the picture is embedded (builder thumbnails, Download SVG); a page passes the file's URL instead,
// so each picture is one cached file, not a copy inside the page for every use.
const scenes: Record<string, Builtin> = Object.fromEntries(
  Object.entries(SCENE_DATA).map(([id, data]) => {
    const Scene: Builtin = ({ label, className, src }) => (
      <svg
        className={className}
        viewBox="0 0 1440 480"
        preserveAspectRatio="xMidYMin slice"
        role={label ? 'img' : undefined}
        aria-label={label || undefined}
        aria-hidden={label ? undefined : true}
      >
        <rect width="1440" height="480" style={fill('surface')} />
        <image href={src ?? data} width="1440" height="480" preserveAspectRatio="xMidYMid slice" />
      </svg>
    );
    return [id, Scene];
  })
);

// Saved portfolios keep their picture IDs; these older drawings are no longer offered for new picks.
const LEGACY: { label: string; items: Record<string, Builtin> }[] = [
  { label: 'Portraits', items: { 'pixel-dev': pixelArt(DEV), ...pixels(PIXEL_PORTRAITS) } },
  { label: 'Covers', items: { ...COVERS, ...pixels(PIXEL_COVERS, true) } },
  { label: 'Marks and icons', items: { ...MARKS, ...pixels(PIXEL_ICONS) } },
  { label: 'Backgrounds', items: pixels(PIXEL_BACKGROUNDS, true) }
];

export const BUILTIN_LABELS: Record<string, string> = {
  'pixel-scene-alpine-lake': 'Alpine lake',
  'pixel-scene-forest-waterfall': 'Forest waterfall',
  'pixel-scene-desert-sunset': 'Desert sunset',
  'pixel-scene-rainy-city': 'Rainy city',
  'scene-autumn-garden': 'Autumn garden',
  'scene-winter-cabin': 'Winter cabin',
  'scene-coastal-lighthouse': 'Coastal lighthouse',
  'scene-sakura-stream': 'Cherry blossom stream',
  'scene-crimson-spartan': 'Crimson Spartan',
  'scene-crimson-rooftops': 'Crimson rooftops',
  'scene-ink-ronin': 'Ink ronin',
  'scene-ink-dragon': 'Ink dragon',
  'scene-storm-dragon': 'Storm dragon',
  'scene-moonlit-samurai': 'Moonlit samurai',
  'scene-spartan-coast': 'Spartan coast',
  'scene-dragon-sanctuary': 'Dragon sanctuary',
  'scene-aurora-lake': 'Aurora lake',
  'scene-autumn-shrine': 'Autumn shrine',
  'scene-spring-meadow': 'Spring meadow',
  'scene-summer-islands': 'Summer islands'
};

/** Only panoramic scenes are offered now. Saved older picture references remain valid. */
const select = (ids: string[]) => Object.fromEntries(ids.map((id) => [id, scenes[id]!]));
const GROUPS = [
  {
    label: 'Scenic landscapes',
    items: select([
      ...Object.keys(PIXEL_SCENES),
      'scene-autumn-garden',
      'scene-winter-cabin',
      'scene-coastal-lighthouse',
      'scene-sakura-stream',
      'scene-aurora-lake',
      'scene-autumn-shrine',
      'scene-spring-meadow',
      'scene-summer-islands'
    ])
  },
  {
    label: 'Anime · Black & red',
    items: select(['scene-crimson-spartan', 'scene-crimson-rooftops', 'scene-storm-dragon', 'scene-spartan-coast'])
  },
  {
    label: 'Anime · Black & white',
    items: select(['scene-ink-ronin', 'scene-ink-dragon', 'scene-moonlit-samurai', 'scene-dragon-sanctuary'])
  }
];

export const BUILTIN_GROUPS = GROUPS.map((g) => ({ label: g.label, ids: Object.keys(g.items) }));

export const BUILTINS: Record<string, Builtin> = Object.assign(
  {},
  ...GROUPS.map((g) => g.items),
  ...LEGACY.map((g) => g.items)
);
