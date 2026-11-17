import type { ImageRef, PortfolioConfig } from '@portfolioforge/schema';
import { BUILTINS, SCENE_DATA, sceneFile } from './builtins';

export type PictureProps = {
  image: ImageRef;
  assets: PortfolioConfig['assets'];
  /** Prefix for uploaded files, for a site served under a sub-path (GitHub Pages). */
  basePath: string;
  /** Alt text for built-in pictures; uploads use their own alt text. */
  fallbackAlt: string;
  className?: string;
  /** Above the fold: load at once instead of lazily. */
  eager?: boolean;
};

/** A built-in scene's picture file under the base path, or undefined for any other picture. */
export function sceneUrl(asset: string, basePath: string): string | undefined {
  const id = asset.startsWith('builtin:') ? asset.slice('builtin:'.length) : '';
  return SCENE_DATA[id] ? `${basePath}/${sceneFile(id)}` : undefined;
}

/** The one place that turns an image reference into markup, so every URL gets the base path. */
export function Picture({ image, assets, basePath, fallbackAlt, className, eager }: PictureProps) {
  if (image.asset.startsWith('builtin:')) {
    const id = image.asset.slice('builtin:'.length);
    const Builtin = BUILTINS[id];
    // A scene links its picture file, which the site writes once; other built-ins are small drawings.
    return Builtin ? <Builtin label={fallbackAlt} className={className} src={sceneUrl(image.asset, basePath)} /> : null;
  }
  const meta = assets[image.asset];
  if (!meta) return null;
  return (
    <img
      className={className}
      src={`${basePath}/${meta.path}`}
      width={meta.width}
      height={meta.height}
      alt={meta.decorative ? '' : meta.alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      style={meta.focal ? { objectPosition: `${meta.focal.x * 100}% ${meta.focal.y * 100}%` } : undefined}
    />
  );
}
