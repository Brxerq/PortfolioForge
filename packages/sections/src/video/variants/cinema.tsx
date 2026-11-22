import type { VariantProps } from '@portfolioforge/engine';
import type { VideoContent } from '../schema';
import { VideoView } from '../view';

export default function Cinema(props: VariantProps<VideoContent>) {
  return <VideoView {...props} layout="cinema" />;
}
