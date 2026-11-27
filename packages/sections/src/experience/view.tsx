'use client';
import { useState, useSyncExternalStore, type ReactNode } from 'react';
import { BriefcaseBusinessIcon, InfinityIcon } from 'lucide-react';
import { IconTile, Panel, PanelHeading, ShowMore, Tag, VerticalDivider } from '@portfolioforge/themes/classic';
import type { SectionStrings } from '@portfolioforge/themes';
import { fill } from '../fill';
import { marks } from '../hero/rich';
import type { ExperienceItemData } from './schema';

const MAX = 3;
type Position = ExperienceItemData['positions'][number];
/** An item with its logo already drawn (a picture cannot be made in the browser part), and its place in the content. */
type Entry = { item: ExperienceItemData; index: number; logo: ReactNode };

export function ExperienceView({
  id,
  title,
  entries,
  t,
  fold
}: {
  id: string;
  title: string;
  entries: Entry[];
  t: SectionStrings;
  /** False on a section's own page and on a home page with a View all link (`folds`): every item shows. */
  fold: boolean;
}) {
  const [open, setOpen] = useState(false);
  /** Two groups, each in data order. The main roles past the first three stay behind "Show more". */
  const main = entries.filter((e) => !e.item.side);
  const side = entries.filter((e) => e.item.side);
  const max = fold ? MAX : Infinity;
  const visible = open ? main : main.slice(0, max);
  const list = (group: Entry[]) =>
    group.map(({ item, index, logo }) => (
      <ExperienceItem key={item.id} anchor={`${id}-${item.id}`} index={index} experience={item} logo={logo} t={t} />
    ));

  return (
    <Panel>
      <PanelHeading id={id} title={title} />

      <div className="px-4">{list(visible)}</div>

      {main.length > max ? <ShowMore open={open} onToggle={() => setOpen((value) => !value)} /> : null}

      {side.length > 0 ? (
        <div className="screen-line-top px-4">
          <h3 className="pt-4 text-sm font-semibold">{t.partTime}</h3>
          {list(side)}
        </div>
      ) : null}
    </Panel>
  );
}

function ExperienceItem({
  anchor,
  index,
  experience,
  logo,
  t
}: {
  anchor: string;
  index: number;
  experience: ExperienceItemData;
  logo: ReactNode;
  t: SectionStrings;
}) {
  return (
    <div id={anchor} data-pf-item={index} className="screen-line-bottom scroll-mt-14 space-y-4 py-4">
      <div className="flex items-start gap-3 sm:items-center">
        <div className="flex size-6 shrink-0 items-center justify-center select-none">
          {logo ? <IconTile>{logo}</IconTile> : <span className="flex size-2 rounded-full bg-muted-foreground/40" />}
        </div>

        <div className="flex min-w-0 flex-1 items-center justify-between gap-3 pe-1">
          <h3 className="text-lg leading-6 font-semibold">
            {experience.href ? (
              <a
                href={experience.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground underline-offset-4 hover:underline"
              >
                {marks(experience.company)}
              </a>
            ) : (
              marks(experience.company)
            )}
          </h3>
          {experience.current ? (
            <span className="relative flex size-2.5 items-center justify-center">
              <span className="absolute inline-flex size-2.5 animate-ping rounded-full bg-info opacity-50 motion-reduce:animate-none" />
              <span className="relative inline-flex size-1.5 rounded-full bg-info" />
              <span className="sr-only">{t.current}</span>
            </span>
          ) : null}
        </div>
      </div>

      <div className="relative space-y-4 before:absolute before:start-3 before:h-full before:w-px before:bg-border">
        {experience.positions.map((position, index) => (
          <ExperiencePositionItem key={index} position={position} t={t} />
        ))}
      </div>
    </div>
  );
}

function ExperiencePositionItem({ position, t }: { position: Position; t: SectionStrings }) {
  const { start, end } = position;
  const isOngoing = !end;
  const duration = formatDuration(start, end, useNow(), t);

  return (
    <div className="group/experience-position relative">
      <div className="pointer-events-none absolute bottom-0 start-3 hidden size-4 bg-background group-last/experience-position:flex">
        <span className="size-full -translate-y-2 rounded-bl-sm border-b border-l border-line" />
      </div>

      <div className="relative z-[1] mb-1 flex items-start gap-3 text-base">
        <IconTile>
          <BriefcaseBusinessIcon />
        </IconTile>
        <h4 className="flex-1 font-medium text-balance">{marks(position.title)}</h4>
      </div>

      <dl className="flex flex-wrap items-center gap-2 ps-9 text-sm text-muted-foreground">
        <div>
          <dt className="sr-only">{t.employmentPeriod}</dt>
          <dd className="flex items-center gap-0.5 tabular-nums">
            <span>{start}</span>
            <span className="font-mono">—</span>
            {isOngoing ? (
              <InfinityIcon className="size-4 translate-y-px" role="img" aria-label={t.present} strokeWidth={1.5} />
            ) : (
              <span>{end}</span>
            )}
          </dd>
        </div>
        {duration ? (
          // A <dl> may hold only groups, so the rule is drawn inside the second one.
          <div className="flex items-center gap-2">
            <VerticalDivider />
            <dt className="sr-only">{t.duration}</dt>
            {/* A job still going counts up to today, so the built page can be a month behind the browser. */}
            <dd className="tabular-nums" suppressHydrationWarning>
              {duration}
            </dd>
          </div>
        ) : null}
      </dl>

      {position.where || position.description || position.highlights.length ? (
        <div className="space-y-2 pt-3 ps-9 text-sm text-muted-foreground">
          {/* bdi: a Latin sentence on a right-to-left page keeps its full stop at its end. */}
          {position.where ? (
            <p className="font-mono text-xs">
              <bdi>{position.where}</bdi>
            </p>
          ) : null}
          {position.description ? (
            <p className="text-pretty">
              <bdi>{marks(position.description)}</bdi>
            </p>
          ) : null}
          {position.highlights.length ? (
            <ul className="list-[square] space-y-1 ps-4 marker:text-[var(--node)]">
              {position.highlights.map((item, j) => (
                <li key={j} className="text-pretty">
                  <bdi>{marks(item)}</bdi>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      {position.skills.length ? (
        <ul className="flex flex-wrap gap-1.5 pt-3 ps-9">
          {position.skills.map((skill, j) => (
            <li key={j} className="flex">
              <Tag>{skill}</Tag>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/** `units` gives the year and month marks (site strings `section.years`, `section.months`); English by default. */
const noChange = () => () => {};
let clientNow: Date | undefined;
/**
 * Today in the browser, and null in the static HTML and while it hydrates: a job still going is counted up to
 * the day the visitor reads it, not the day the site was built, and the HTML matches the first render.
 */
export const useNow = () =>
  useSyncExternalStore(
    noChange,
    () => (clientNow ??= new Date()),
    () => null
  );

export function formatDuration(
  start: string,
  end?: string,
  /** null: today is not known yet, so a job still going shows no length. */
  now: Date | null = new Date(),
  units: { years: string; months: string } = { years: '{n}y', months: '{n}m' }
): string {
  const y = (n: number) => fill(units.years, { n });
  const m = (n: number) => fill(units.months, { n });
  const startHasMonth = start.includes('.');
  const endHasMonth = end ? end.includes('.') : true;

  // A start with only a year, still going: the month is not known, so a count of months would be a guess.
  if (!startHasMonth && !end) {
    return '';
  }

  if (!startHasMonth && end && !endHasMonth) {
    // Both years count in full, as a year-only start counts from January: 2020 to 2021 is 2 years.
    const years = parseInt(end, 10) - parseInt(start, 10) + 1;
    return years > 0 ? y(years) : '';
  }

  const startDate = parsePeriodDate(start, 'first');
  if (!end && !now) return '';
  const endDate = end ? parsePeriodDate(end, 'last') : now!;
  const totalMonths = monthsSince(startDate, endDate) + 1;
  if (totalMonths <= 0) {
    return '';
  }
  if (totalMonths < 12) {
    return m(totalMonths);
  }
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  return months === 0 ? y(years) : `${y(years)} ${m(months)}`;
}

/** `03.2024` or `2024` (the schema's Period) as the first day of that month, at local midnight. */
function parsePeriodDate(str: string, fallbackMonth: 'first' | 'last'): Date {
  const [month, year] = str.includes('.') ? str.split('.') : [fallbackMonth === 'last' ? '12' : '01', str];
  const date = new Date(0);
  // setFullYear, as `new Date(y, m)` reads a year under 100 as 19xx.
  date.setFullYear(Number(year), Number(month) - 1, 1);
  date.setHours(0, 0, 0, 0);
  return date;
}

/**
 * Whole months from `start` (the 1st, at midnight) to `later`, as date-fns `differenceInMonths` counts them: a
 * `later` before `start` that is not itself the 1st at midnight counts one month fewer back.
 */
function monthsSince(start: Date, later: Date): number {
  const months = (later.getFullYear() - start.getFullYear()) * 12 + later.getMonth() - start.getMonth();
  if (later >= start) return months;
  const monthStart = new Date(later);
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);
  return later.getTime() === monthStart.getTime() ? months : months + 1;
}
