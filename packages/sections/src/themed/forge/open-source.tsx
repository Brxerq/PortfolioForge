import type { VariantProps } from '@portfolioforge/engine';
import type { OpenSourceContent } from '../../open-source/schema';
import { Shelf } from './open-source-shelf';
import { titleOf } from './tier2-scene';

/** A shelf of tall cartridge spines; the one in focus lifts and its description shows under the shelf. */
export default function ForgeOpenSource({ content, ctx }: VariantProps<OpenSourceContent>) {
  return <Shelf id={ctx.headingId} title={titleOf(ctx, 'open-source')} items={content.items} t={ctx.strings.section} />;
}
