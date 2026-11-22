'use client';
import type { ReactNode } from 'react';
import { Disclosure, DisclosureButton, DisclosurePanel } from '@headlessui/react';
import { ChevronsUpDownIcon, GraduationCapIcon, InfinityIcon } from 'lucide-react';
import { IconTile, Tag, VerticalDivider } from '@portfolioforge/themes/classic';
import type { SectionStrings } from '@portfolioforge/themes';
import { marks } from '../hero/rich';
import type { EducationItemData } from './schema';

export function EducationItem({
  item,
  index,
  logo,
  t
}: {
  item: EducationItemData;
  index: number;
  logo: ReactNode;
  t: SectionStrings;
}) {
  const { start, end } = item;
  const isOngoing = !end;
  /** Lines the text up under the name: tile width plus the 12px gap. */
  const indent = logo ? 'ps-[60px]' : 'ps-9';

  return (
    <div
      data-pf-item={index}
      className="group/education-item relative before:absolute before:start-3 before:h-full before:w-px before:bg-border"
    >
      <div
        className="pointer-events-none absolute bottom-0 start-3 hidden size-4 bg-background group-last/education-item:flex"
        aria-hidden
      >
        <span className="size-full -translate-y-2 rounded-bl-sm border-b border-l border-line" />
      </div>

      <Disclosure defaultOpen={item.open && Boolean(item.description)}>
        <DisclosureButton disabled={!item.description} className="group block w-full text-left disabled:cursor-default">
          <div className="relative z-[1] mb-1 flex items-start gap-3 text-base">
            {/* A school logo is the full 2:1 mark, so its tile is twice as wide. */}
            <IconTile className={logo ? '!w-12' : undefined}>{logo ?? <GraduationCapIcon />}</IconTile>
            <h3 className="flex-1 text-lg leading-snug font-medium text-balance">{marks(item.school)}</h3>
            {item.description ? <ChevronsUpDownIcon className="size-4 shrink-0 text-muted-foreground" /> : null}
          </div>

          {/* Spans, not a <dl>: the row sits inside a button, which may hold only phrasing content. */}
          <span className={`flex min-w-0 flex-wrap items-center gap-x-2 ${indent} text-sm text-muted-foreground`}>
            {start ? (
              <span className="flex items-center gap-0.5 tabular-nums">
                <span className="sr-only">{t.studyPeriod}</span>
                <span>{start}</span>
                <span className="font-mono">—</span>
                {isOngoing ? (
                  <InfinityIcon className="size-4" role="img" aria-label={t.present} strokeWidth={1.5} />
                ) : (
                  <span>{end}</span>
                )}
              </span>
            ) : null}
            {item.degree ? (
              <>
                {/* Not on a phone: the degree wraps to its own line there, and the rule would hang at the line end. */}
                {start ? <VerticalDivider className="hidden sm:inline-block" /> : null}
                <span className="min-w-0 text-pretty">
                  <span className="sr-only">{t.degree}</span>
                  {marks(item.degree)}
                </span>
              </>
            ) : null}
          </span>
        </DisclosureButton>

        {item.description ? (
          <DisclosurePanel className="overflow-hidden">
            <div
              className={`min-w-0 whitespace-pre-wrap break-words pt-3 pb-1 ${indent} text-sm text-muted-foreground`}
            >
              {marks(item.description)}
            </div>
          </DisclosurePanel>
        ) : null}
      </Disclosure>

      {item.skills.length ? (
        <ul className={`flex flex-wrap gap-1.5 pt-3 ${indent}`}>
          {item.skills.map((skill, j) => (
            <li key={j} className="flex">
              <Tag>{skill}</Tag>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
