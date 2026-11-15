import { isValidElement, type ReactElement, type ReactNode } from 'react';
import { svgFile, tokenHex, type ColorTokens } from '@portfolioforge/themes';
import { BUILTINS } from './builtins';

type ShapeProps = { children?: ReactNode; style?: { fill?: string } } & Record<string, unknown>;

/** The shapes of a built-in picture as SVG text, each with its colour from the palette. */
function shapes(node: ReactNode, tokens: ColorTokens): string {
  if (Array.isArray(node)) return node.map((n) => shapes(n, tokens)).join('');
  if (!isValidElement<ShapeProps>(node)) return '';
  const { children, style, ...attrs } = node.props;
  // A fragment: only its children draw.
  if (typeof node.type !== 'string') return shapes(children, tokens);
  const text = Object.entries(attrs)
    .map(([k, v]) => ` ${k}="${String(v)}"`)
    .join('');
  return node.type === 'image'
    ? `<image${text}/>`
    : `<${node.type}${text} fill="${tokenHex(style?.fill ?? '', tokens)}"/>`;
}

/**
 * A built-in picture as a standalone SVG file, in the colours of one palette (light or dark). The page
 * draws it with CSS variables; a file has none, so every colour is a hex here.
 */
export function builtinSvg(id: string, tokens: ColorTokens, title: string): string {
  const Builtin = BUILTINS[id] as ((props: { label: string }) => ReactElement<ShapeProps>) | undefined;
  if (!Builtin) throw new Error(`No built-in picture "${id}"`);
  // The built-ins are plain functions with no hooks, so one call gives the drawing.
  const { viewBox, shapeRendering, children } = Builtin({ label: '' }).props;
  const [, , width, height] = String(viewBox).split(' ').map(Number);
  return svgFile({
    width: width!,
    height: height!,
    title,
    pixel: shapeRendering === 'crispEdges',
    body: shapes(children, tokens)
  });
}
