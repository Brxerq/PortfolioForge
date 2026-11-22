import { Picture, type VariantProps } from '@portfolioforge/engine';
import { plain } from '@portfolioforge/schema/marks';
import { Panel, PanelContent, PanelHeading } from '@portfolioforge/themes/classic';
import { fill } from '../../fill';
import { marks } from '../../hero/rich';
import { videoEmbed, type VideoContent } from '../schema';
import { LinkedVideo } from '../linked';

// CSS tokens only (see docs/tokens.md): no raw colours, no px font sizes.
export default function Classic({ content, ctx }: VariantProps<VideoContent>) {
  const t = ctx.strings.section;
  const title = ctx.title ?? ctx.strings.sections.video ?? 'Video';
  const upload = content.video ? ctx.assets[content.video.asset] : undefined;
  const mp4 = upload?.path.endsWith('.mp4') ? upload : undefined;
  const poster = mp4?.poster ? ctx.assets[mp4.poster] : undefined;
  const embed = !mp4 && content.link ? videoEmbed(content.link) : undefined;
  const label = mp4 && !mp4.decorative && mp4.alt ? mp4.alt : content.caption ? plain(content.caption) : title;
  const frame = 'aspect-video w-full overflow-hidden rounded-lg border border-line bg-muted';
  return (
    <Panel>
      <PanelHeading id={ctx.headingId.replace(/-title$/, '')} title={title} />
      <PanelContent className="grid gap-3">
        {mp4 ? (
          // The visitor starts it: sound and the browser's own controls, nothing loads before Play but its size.
          <video
            className={`${frame} object-contain`}
            src={`${ctx.basePath}/${mp4.path}`}
            poster={poster && `${ctx.basePath}/${poster.path}`}
            width={mp4.width}
            height={mp4.height}
            controls
            playsInline
            preload="metadata"
            aria-label={label}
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
        ) : null}
        {content.caption && <p className="text-pretty text-muted-foreground">{marks(content.caption)}</p>}
        {content.transcript && (
          <details className="text-sm">
            <summary className="cursor-pointer">{t.transcript}</summary>
            <p className="mt-2 whitespace-pre-line text-pretty">{content.transcript}</p>
          </details>
        )}
      </PanelContent>
    </Panel>
  );
}
