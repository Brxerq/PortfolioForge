import { Picture, type VariantProps } from '@portfolioforge/engine';
import { plain } from '@portfolioforge/schema/marks';
import { Panel, PanelContent, PanelHeading } from '@portfolioforge/themes/classic';
import { fill } from '../fill';
import { marks } from '../hero/rich';
import { LinkedVideo } from './linked';
import { OwnVideo } from './player';
import { videoEmbed, type VideoContent } from './schema';

/** How the video sits: in the panel, beside its words, or across the full width with the words under it. */
export type VideoLayout = 'classic' | 'split' | 'cinema';

// CSS tokens only (see docs/tokens.md): no raw colours, no px font sizes.
export function VideoView({ content, ctx, layout }: VariantProps<VideoContent> & { layout: VideoLayout }) {
  const t = ctx.strings.section;
  const title = ctx.title ?? ctx.strings.sections.video ?? 'Video';
  const upload = content.video ? ctx.assets[content.video.asset] : undefined;
  const mp4 = upload?.path.endsWith('.mp4') ? upload : undefined;
  const poster = mp4?.poster ? ctx.assets[mp4.poster] : undefined;
  const embed = !mp4 && content.link ? videoEmbed(content.link) : undefined;
  const label = mp4?.alt ? mp4.alt : content.caption ? plain(content.caption) : title;
  const frame = `aspect-video w-full overflow-hidden border-line bg-muted ${layout === 'cinema' ? 'border-y' : 'rounded-lg border'}`;
  const player = mp4 ? (
    <OwnVideo
      className={`${frame} object-contain`}
      src={`${ctx.basePath}/${mp4.path}`}
      poster={poster && `${ctx.basePath}/${poster.path}`}
      width={mp4.width}
      height={mp4.height}
      label={label}
    />
  ) : embed && content.link ? (
    <LinkedVideo
      className={frame}
      href={content.link}
      src={embed.src}
      title={label}
      play={fill(t.playVideo, { title: label, host: embed.host })}
    >
      {content.poster && (
        <Picture
          image={content.poster}
          assets={ctx.assets}
          basePath={ctx.basePath}
          fallbackAlt=""
          className="size-full object-cover"
        />
      )}
    </LinkedVideo>
  ) : null;
  const words = (
    <>
      {content.caption && (
        <p className={`text-pretty text-muted-foreground ${layout === 'split' ? 'text-lg' : ''}`}>
          {marks(content.caption)}
        </p>
      )}
      {content.transcript && (
        <details className="text-sm">
          <summary className="cursor-pointer">{t.transcript}</summary>
          <p className="mt-2 whitespace-pre-line text-pretty">{content.transcript}</p>
        </details>
      )}
    </>
  );
  return (
    <Panel>
      <PanelHeading id={ctx.headingId.replace(/-title$/, '')} title={title} />
      {layout === 'cinema' ? (
        <>
          {player}
          <PanelContent className="grid gap-3 text-center">{words}</PanelContent>
        </>
      ) : (
        <PanelContent className={layout === 'split' ? 'grid items-center gap-6 md:grid-cols-[3fr_2fr]' : 'grid gap-3'}>
          {player}
          {layout === 'split' ? <div className="grid content-center gap-3">{words}</div> : words}
        </PanelContent>
      )}
    </Panel>
  );
}
