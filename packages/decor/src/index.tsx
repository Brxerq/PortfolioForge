import type { CSSProperties, ReactNode } from 'react';
import type { Chrome, Decor } from '@portfolioforge/schema';

type Color = Decor['frame']['color'];

/** `border` and `accent` read the palette; a hex value is a custom colour (validated by the schema). */
export const decorColor = (c: Color) => (c === 'border' ? 'var(--border)' : c === 'accent' ? 'var(--accent)' : c);

const layerStyle = (color: Color, intensity: number) =>
  ({ '--decor-color': decorColor(color), '--decor-strength': `${intensity}%` }) as CSSProperties;

/**
 * The decoration layers, drawn by the engine inside every theme's shell. Each returns null when off. A theme whose
 * shell draws a part itself (Classic's rails, Terminal's window, ruler and scan lines, Paper's grain) hides the
 * engine's layer for it in its own CSS. `image` is the drawn background picture (decor.background image).
 */
export function DecorLayers({ decor, image }: { decor: Decor; image?: ReactNode }) {
  const { frame, rulers, texture, nodes, background } = decor;
  return (
    <>
      <BackgroundLayer background={background} image={image} />
      <GridLayer grid={decor.grid} />
      {nodes.variant !== 'none' && (
        <div
          className={`pf-layer pf-nodes pf-nodes-${nodes.variant}`}
          aria-hidden="true"
          style={layerStyle(nodes.color, nodes.intensity)}
        />
      )}
      {frame.variant !== 'none' && (
        <div
          className={`pf-layer pf-frame-${frame.variant}`}
          aria-hidden="true"
          style={layerStyle(frame.color, frame.intensity)}
        />
      )}
      {rulers.variant !== 'none' && (
        <div
          className={`pf-layer pf-rulers pf-rulers-${rulers.variant}`}
          data-unit={rulers.unit}
          aria-hidden="true"
          style={layerStyle(rulers.color, rulers.intensity)}
        />
      )}
      {texture.variant !== 'none' && (
        <div
          className={`pf-layer pf-texture pf-texture-${texture.variant}`}
          aria-hidden="true"
          style={{ '--decor-strength': texture.intensity / 100 } as CSSProperties}
        />
      )}
    </>
  );
}

/** The page background behind everything: a wash or mesh of the accent, or a picture, blurred and dimmed. */
function BackgroundLayer({ background, image }: { background: Decor['background']; image?: ReactNode }) {
  if (background.variant === 'flat' || (background.variant === 'image' && !image)) return null;
  return (
    <div
      className={`pf-layer pf-bg pf-bg-${background.variant}`}
      aria-hidden="true"
      style={
        {
          '--decor-strength': background.intensity / 100,
          '--bg-blur': `${background.blur}px`,
          '--bg-dim': background.dim / 100
        } as CSSProperties
      }
    >
      {background.variant === 'image' ? image : null}
    </div>
  );
}

/** The background grid. */
export function GridLayer({ grid }: { grid: Decor['grid'] }) {
  if (grid.variant === 'none') return null;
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
