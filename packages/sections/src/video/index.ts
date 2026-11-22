import { defineSection } from '@portfolioforge/engine';
import { videoDefaults, videoSchema } from './schema';
import Cinema from './variants/cinema';
import Classic from './variants/classic';
import Split from './variants/split';

export const video = defineSection({
  kind: 'video',
  label: 'Video',
  aiGuide:
    'An intro video: an uploaded MP4, or a YouTube or Vimeo address in "link". Good: a one-line caption that says what the video shows, and the words said in it as the transcript. Never invent a link.',
  schema: videoSchema,
  defaults: videoDefaults,
  variants: {
    classic: { label: 'Classic', Component: Classic },
    split: { label: 'Side by side', Component: Split },
    cinema: { label: 'Full width', Component: Cinema }
  }
});
