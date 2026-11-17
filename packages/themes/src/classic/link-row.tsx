import { ArrowUpRightIcon } from 'lucide-react';
import { Tooltip } from './tooltip';
import { IconTile } from './icon-tile';
import { Tag } from './tag';
import { fill, SECTION_EN, type SectionStrings } from '../shell-strings';

type Props = {
  icon: React.ReactNode;
  /** The title as drawn; `label` is the same words as plain text, for the arrow button's name. */
  title: React.ReactNode;
  label: string;
  meta: string;
  href: string;
  description: React.ReactNode;
  tags: string[];
  /** A web page for the work. It gets the arrow button. */
  page?: string;
  /** The section text in the site's language (`ctx.strings.section`); English without it. */
  t?: SectionStrings;
};

/** One open row in the project-list style: icon tile, dashed rule, title, details, tags. */
export function LinkRow({ icon, title, label, meta, href, description, tags, page, t = SECTION_EN }: Props) {
  return (
    <div className="group/row flex transition-[background-color] duration-150 ease-out hover:bg-accent-muted">
      <IconTile className="mx-4 mt-4">{icon}</IconTile>
      <div className="min-w-0 flex-1 space-y-3 border-l border-dashed border-line p-4">
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <h3 className="leading-snug font-medium text-balance">
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground no-underline hover:underline"
              >
                {title}
                <span className="sr-only">{t.newTab}</span>
              </a>
            </h3>
            <p className="font-mono text-xs text-muted-foreground">{meta}</p>
          </div>
          {page ? (
            <Tooltip label={t.openPage}>
              <a
                className="flex size-8 shrink-0 items-center justify-center rounded-full border border-[color-mix(in_oklab,currentColor_35%,transparent)] text-muted-foreground no-underline hover:text-foreground"
                href={page}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={fill(t.openPageOf, { title: label })}
              >
                <ArrowUpRightIcon className="size-4" />
              </a>
            </Tooltip>
          ) : null}
        </div>
        {/* bdi: a Latin sentence on a right-to-left page keeps its full stop at its end. */}
        <p className="text-sm text-pretty text-muted-foreground">
          <bdi>{description}</bdi>
        </p>
        <ul className="flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <li key={tag} className="flex">
              <Tag>{tag}</Tag>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
