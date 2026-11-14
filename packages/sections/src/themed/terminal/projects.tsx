import { Picture, type VariantProps } from '@portfolioforge/engine';
import { fill } from '../../fill';
import type { ProjectItemData, ProjectsContent } from '../../projects/schema';
import { Dim, ext, flag, Head, Screen, wordsOf } from './kit';
import { More } from './more';
import { Thumbs } from './thumbs';

/** As the kind's own variant: five main rows, the rest behind "more"; client work all shown. */
const MAX = 5;

/**
 * `$ ls -l projects/`: a table, one row a project: a permissions glyph, its role, client or `-`, its skill count as
 * the size, and the title as `title/`. A row opens `$ cat projects/<title>/README.md` under it: the cover and the
 * pictures in two inks, the text, the skills as `--flags` and the link as `-> url`. The first row is open; one at a
 * time. The item count is ls's own `total` line, never inside the command.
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
            <bdi dir="ltr" className="term-dim term-perm" aria-hidden>
              drwxr-xr-x
            </bdi>
            <span className="term-proj-role">{p.role || '-'}</span>
            <span className="term-dim term-proj-client">{p.client ? w.client : <span aria-hidden>-</span>}</span>
            <bdi dir="ltr" className="term-dim term-proj-size" aria-hidden>
              {p.skills.length}
            </bdi>
            <strong className="term-proj-title">
              {p.title}
              <span aria-hidden>/</span>
            </strong>
          </summary>
          <div id={`${p.id}-text`} className="term-readme term-block">
            <p className="term-cmd" aria-hidden>
              <bdi dir="ltr">
                <b>$</b> <span className="term-cmd-word">cat</span> projects/{p.id}/README.md
              </bdi>
            </p>
            {p.cover ? (
              <div className="term-dither term-cover">
                <Picture image={p.cover} {...picture} />
                <span className="term-ink-a" aria-hidden />
                <span className="term-ink-b" aria-hidden />
              </div>
            ) : null}
            {p.description ? <p>{p.description}</p> : null}
            {shots.length ? (
              <Thumbs
                label={fill(t.picturesOf, { title: p.title })}
                names={shots.map((_, i) => fill(t.openShot, { n: i + 1, count: shots.length, title: p.title }))}
                shots={shots.map((image) => ({
                  thumb: <Picture image={image} {...picture} />,
                  full: (
                    <Picture
                      image={image}
                      {...picture}
                      fallbackAlt={fill(t.pictureOf, { title: p.title })}
                      className="h-auto max-h-[85vh] w-[min(64rem,90vw)] object-contain"
                    />
                  )
                }))}
              />
            ) : null}
            {p.skills.length ? (
              <p className="term-tags">
                {p.skills.map((s) => (
                  <bdi key={s} dir="ltr" data-slot="tag">
                    {flag(s)}
                  </bdi>
                ))}
              </p>
            ) : null}
            {p.link ? (
              <p>
                <Dim>
                  <span aria-hidden>-&gt; </span>
                </Dim>
                <a href={p.link} {...ext(p.link)} aria-label={fill(t.openProject, { title: p.title })}>
                  <bdi dir="ltr">{p.link.replace(/^https:\/\//, '')}</bdi>
                </a>
              </p>
            ) : null}
          </div>
        </details>
      </li>
    );
  };
  const main = content.items.map((p, i) => [p, i] as const).filter(([p]) => !p.client);
  const clients = content.items.map((p, i) => [p, i] as const).filter(([p]) => p.client);
  const labels = { more: ctx.strings.shell.showMore, less: ctx.strings.shell.showLess };
  return (
    <Screen>
      <Head ctx={ctx} cmd="ls" args="-l projects/" fallback="Projects" />
      <p className="term-dim">{fill(w.total, { n: content.items.length })}</p>
      <More className="term-out term-ls" max={MAX} items={main.map(([p, i]) => row(p, i))} labels={labels} />
      {clients.length ? (
        <div className="term-out">
          <h3 className="term-sub">
            <span aria-hidden>## </span>
            {t.forClients}
          </h3>
          <ul className="term-ls">{clients.map(([p, i]) => row(p, i))}</ul>
        </div>
      ) : null}
    </Screen>
  );
}
