// Short MP4 videos for galleries and projects. The file goes to the site as sent, with its location boxes blanked,
// and with no size limit: the person decides.
// The builder only warns, as GitHub warns over 50 MB and refuses a file over 100 MB.
import { LIMITS } from './image';

export const VIDEO_WARN_BYTES = 50 * 1024 * 1024;
export const VIDEO_REFUSED_BYTES = 100 * 1024 * 1024;

export const isVideoFile = (file: File) => file.type === 'video/mp4' || /\.mp4$/i.test(file.name);

/** Which warning a video of `bytes` needs: none, "GitHub warns" (over 50 MB) or "GitHub refuses" (over 100 MB). */
export const videoWarning = (bytes: number): 'big' | 'too-big-for-github' | null =>
  bytes > VIDEO_REFUSED_BYTES ? 'too-big-for-github' : bytes > VIDEO_WARN_BYTES ? 'big' : null;

/**
 * Reads a video in the browser: its size, and its first frame as a WebP picture for the poster (at most the
 * picture limit on its longest side). Rejects a file the browser cannot play.
 */
export async function readVideo(file: File): Promise<{ width: number; height: number; poster: Blob }> {
  const url = URL.createObjectURL(file);
  try {
    const video = document.createElement('video');
    video.muted = true;
    video.preload = 'auto';
    video.src = url;
    await new Promise<void>((done, fail) => {
      video.onloadeddata = () => done();
      video.onerror = () => fail(new Error('not a video'));
    });
    // A moment in, so the poster is not a black first frame.
    await new Promise<void>((done) => {
      video.onseeked = () => done();
      video.currentTime = Math.min(0.1, (video.duration || 0) / 2);
    });
    const { videoWidth: width, videoHeight: height } = video;
    if (!width || !height) throw new Error('not a video');
    const scale = Math.min(1, LIMITS.maxSide / Math.max(width, height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    canvas.getContext('2d')!.drawImage(video, 0, 0, canvas.width, canvas.height);
    const poster = await new Promise<Blob>((done, fail) =>
      canvas.toBlob((b) => (b ? done(b) : fail(new Error('no poster'))), 'image/webp', 0.85)
    );
    return { width, height, poster };
  } finally {
    URL.revokeObjectURL(url);
  }
}
