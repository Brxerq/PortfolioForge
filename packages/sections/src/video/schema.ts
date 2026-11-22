import { z } from 'zod';
import { ImageRef, MARKS } from '@portfolioforge/schema';

/** A YouTube or Vimeo address as the page plays it: the player address is built from the video's id alone. */
export type VideoEmbed = { host: 'YouTube' | 'Vimeo'; src: string };

const YOUTUBE = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com'
]);
const VIMEO = new Set(['vimeo.com', 'www.vimeo.com', 'player.vimeo.com']);
const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
/** The `link` field's description: the builder shows its own hint for it, not the one for page links. */
export const VIDEO_LINK = 'A YouTube or Vimeo address.';

/**
 * The player for a YouTube or Vimeo address, or undefined for any other address. Only https and these exact hosts;
 * the person's text never reaches the player's address, only the id read from it. YouTube plays from its
 * no-cookie host, Vimeo with "do not track".
 */
export function videoEmbed(link: string): VideoEmbed | undefined {
  let url: URL;
  try {
    url = new URL(link);
  } catch {
    return undefined;
  }
  if (url.protocol !== 'https:' || url.username || url.password || url.port) return undefined;
  const host = url.hostname.toLowerCase();
  const parts = url.pathname.split('/').filter(Boolean);
  if (YOUTUBE.has(host) || host === 'youtu.be') {
    const id =
      host === 'youtu.be'
        ? parts.length === 1 && parts[0]
        : parts.length === 1 && parts[0] === 'watch'
          ? url.searchParams.get('v')
          : parts.length === 2 && ['embed', 'shorts', 'live'].includes(parts[0]!) && parts[1];
    return id && YOUTUBE_ID.test(id)
      ? { host: 'YouTube', src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0` }
      : undefined;
  }
  if (VIMEO.has(host)) {
    // vimeo.com/123, vimeo.com/123/abc (an unlisted video's key), player.vimeo.com/video/123?h=abc
    const [id, key] =
      host === 'player.vimeo.com' ? (parts[0] === 'video' ? [parts[1], url.searchParams.get('h')] : []) : parts;
    if (!id || parts.length > 2 || !/^\d{1,12}$/.test(id)) return undefined;
    if (key && !/^[0-9a-f]{1,32}$/.test(key)) return undefined;
    return { host: 'Vimeo', src: `https://player.vimeo.com/video/${id}?autoplay=1&dnt=1${key ? `&h=${key}` : ''}` };
  }
  return undefined;
}

export const videoSchema = z.strictObject({
  /** An uploaded MP4, played on the page itself with sound and the browser's own controls. */
  video: ImageRef.optional(),
  /** A YouTube or Vimeo address, used when there is no uploaded video. Nothing loads from there until Play. */
  link: z
    .string()
    .max(300)
    .describe(VIDEO_LINK)
    .refine((l) => videoEmbed(l) !== undefined, {
      message:
        'Use a YouTube or Vimeo video address, like https://www.youtube.com/watch?v=… or https://vimeo.com/123456'
    })
    .optional(),
  /** The still picture before a YouTube or Vimeo video plays. An uploaded video shows its own poster. */
  poster: ImageRef.optional(),
  /** A line under the video. */
  caption: z.string().max(300).describe(MARKS).optional(),
  /** What is said in the video, for visitors who cannot hear it. It opens under the video. */
  transcript: z.string().max(10000).optional()
});

export type VideoContent = z.infer<typeof videoSchema>;

export const videoDefaults: VideoContent = {
  caption: 'A short hello: who I am and what I build.'
};
