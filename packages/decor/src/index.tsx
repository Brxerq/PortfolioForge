import type { CSSProperties } from 'react';
import type { Chrome, Decor } from '@portfolioforge/schema';

type Color = Decor['frame']['color'];

/** `border` and `accent` read the palette; a hex value is a custom colour (validated by the schema). */
export const decorColor = (c: Color) => (c === 'border' ? 'var(--border)' : c === 'accent' ? 'var(--accent)' : c);

const layerStyle = (color: Color, intensity: number) =>
  ({ '--decor-color': decorColor(color), '--decor-strength': `${intensity}%` }) as CSSProperties;

/**
 * The decoration layers, drawn once by the engine. Each returns null when off.
 * shortcut: only frame rails and the lines/dots grid exist so far; the other layers and variants arrive in phase 5.
 */
export function DecorLayers({ decor }: { decor: Decor }) {
  const { frame } = decor;
  return (
    <>
      <GridLayer grid={decor.grid} />
      {frame.variant === 'rails' && (
        <div className="pf-layer pf-frame-rails" aria-hidden="true" style={layerStyle(frame.color, frame.intensity)} />
      )}
    </>
  );
}

/** The background grid. Themes with their own frame (Classic) draw only this layer. */
export function GridLayer({ grid }: { grid: Decor['grid'] }) {
  if (grid.variant !== 'lines' && grid.variant !== 'dots') return null;
  return (
    <div
      className={`pf-layer pf-grid pf-grid-${grid.variant}`}
      aria-hidden="true"
      style={{ ...layerStyle(grid.color, grid.intensity), '--grid-size': `${grid.size}px` } as CSSProperties}
    />
  );
}

export function Separator({ kind }: { kind: Chrome['separator'] }) {
  return <div className={`pf-sep pf-sep-${kind}`} aria-hidden="true" />;
}
