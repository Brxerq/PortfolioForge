import { Picture, type VariantProps } from '@portfolioforge/engine';
import { plain } from '@portfolioforge/schema/marks';
import { fill } from '../../fill';
import { marks } from '../../hero/rich';
import type { ProjectItemData, ProjectsContent } from '../../projects/schema';
import { ext, Head, Screen, wordsOf } from './kit';
import { More } from './more';
import { Thumbs } from './thumbs';
import { folds } from '../../folds';

/** Five rows, the rest behind "more". */
const MAX = 5;

/**
 * `$ ls ~/projects`: a file tree, one folder a project: its name, then its role (and `client`) dim. A folder opens
 * under it: the cover and pictures in two inks, the text, the skills dim and the link. The first is open; one at a
 * time.
 */
export default function TerminalProjects({ content, ctx }: VariantProps<ProjectsContent>) {
  const t = ctx.strings.section;
  const w = wordsOf(ctx);
  const group = `${ctx.headingId}-rows`;
  const picture = { assets: ctx.assets, basePath: ctx.basePath, fallbackAlt: '' };
  const first = content.items[0]?.id;
  const row = (p: ProjectItemData, index: number) => {
    const shots = (p.gallery ?? []).filter((image) => image.asset.startsWith('builtin:') || image.asset in ctx.assets);
    return (
      <li key={p.id} data-pf-item={index}>
        <details name={group} open={p.id === first} className="term-proj">
          <summary className="term-proj-row">
            <svg className="term-folder-icon" viewBox="0 0 24 24" aria-hidden>
              <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
            </svg>
            <strong className="term-proj-title">
              <bdi>{marks(p.title)}</bdi>
            </strong>
            {p.role || p.client ? (
              <span className="term-dim term-proj-role">
                {p.role ? <bdi>{p.role}</bdi> : null}
                {p.role && p.client ? ' · ' : null}
                {p.client ? w.client : null}
              </span>
            ) : null}
          </summary>
          <div data-slot="panel" className="term-readme term-block">
            {p.cover ? (
              <div className="term-dither term-cover">
                <Picture image={p.cover} {...picture} />
                <span className="term-ink-a" aria-hidden />
                <span className="term-ink-b" aria-hidden />
              </div>
            ) : null}
            {p.description ? (
              <p className="term-readme-text" dir="auto">
                {marks(p.description)}
              </p>
            ) : null}
            {shots.length ? (
              <Thumbs
                label={fill(t.picturesOf, { title: plain(p.title) })}
                names={shots.map((_, i) => fill(t.openShot, { n: i + 1, count: shots.length, title: plain(p.title) }))}
                shots={shots.map((image) => ({
                  thumb: <Picture image={image} {...picture} />,
                  full: (
                    <Picture
                      image={image}
                      {...picture}
                      fallbackAlt={fill(t.pictureOf, { title: plain(p.title) })}
                      className="h-auto max-h-[85vh] w-[min(64rem,90vw)] object-contain"
                    />
                  )
                }))}
              />
            ) : null}
            {p.skills.length ? (
              <p className="term-trail">
                {p.skills.map((s, j) => (
                  <span key={j} data-slot="tag">
                    {s}
                  </span>
                ))}
              </p>
            ) : null}
            {p.link ? (
              <p className="term-proj-link">
                <a href={p.link} {...ext(p.link)}>
                  <bdi dir="ltr">{p.link.replace(/^https:\/\//i, '')}</bdi>
                  <span className="sr-only">
                    : {plain(p.title)}
                    {t.newTab}
                  </span>
                </a>
              </p>
            ) : null}
          </div>
        </details>
      </li>
    );
  };
  // Work for clients after the person's own, in the same tree (its role line says client). As in Classic, the fold
  // holds the person's own projects only: client work always shows.
  const rows = (client: boolean) => content.items.flatMap((p, i) => (Boolean(p.client) === client ? [row(p, i)] : []));
  const labels = { more: wordsOf(ctx).more, less: ctx.strings.shell.showLess };
  return (
    <Screen>
      <Head ctx={ctx} cmd="ls" file={(name) => `~/${name}`} />
      <More
        className="term-out term-ls"
        max={folds(ctx, content) ? MAX : Infinity}
        items={rows(false)}
        tail={rows(true)}
        labels={labels}
      />
    </Screen>
  );
}
