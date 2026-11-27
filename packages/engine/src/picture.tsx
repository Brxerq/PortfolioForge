import type { ImageRef, PortfolioConfig } from '@portfolioforge/schema';
import { LoopVideo } from '@portfolioforge/themes/classic';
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
    const src = sceneUrl(image.asset, basePath);
    // An SVG <image> cannot load lazily, so a scene outside the hero is an <img>, cropped as the drawing crops it.
    if (src && !eager) {
      return (
        <img
          className={className}
          src={src}
          width={1440}
          height={480}
          alt={fallbackAlt}
          data-scene=""
          loading="lazy"
          decoding="async"
          style={{ objectFit: 'cover', objectPosition: '50% 0', background: 'var(--surface)' }}
        />
      );
    }
    // A scene links its picture file, which the site writes once; other built-ins are small drawings.
    return Builtin ? <Builtin label={fallbackAlt} className={className} src={src} /> : null;
  }
  const meta = assets[image.asset];
  if (!meta) return null;
  const focal = meta.focal ? { objectPosition: `${meta.focal.x * 100}% ${meta.focal.y * 100}%` } : undefined;
  // A short video in place of a picture (a gallery picture or a project's): still on its poster when it should not move.
  if (meta.path.endsWith('.mp4')) {
    const poster = meta.poster ? assets[meta.poster] : undefined;
    return (
      <LoopVideo
        className={className}
        style={focal}
        src={`${basePath}/${meta.path}`}
        poster={poster && `${basePath}/${poster.path}`}
        width={meta.width}
        height={meta.height}
        label={meta.decorative ? '' : meta.alt}
      />
    );
  }
  return (
    <img
      className={className}
      src={`${basePath}/${meta.path}`}
      width={meta.width}
      height={meta.height}
      alt={meta.decorative ? '' : meta.alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      style={focal}
    />
  );
}
