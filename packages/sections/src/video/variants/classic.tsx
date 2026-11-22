import type { VariantProps } from '@portfolioforge/engine';
import type { VideoContent } from '../schema';
import { VideoView } from '../view';

export default function Classic(props: VariantProps<VideoContent>) {
  return <VideoView {...props} layout="classic" />;
}
