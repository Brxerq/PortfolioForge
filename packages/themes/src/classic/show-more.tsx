'use client';
import { ChevronDownIcon } from 'lucide-react';
import { cn } from './cn';

/** The "Show more / Show less" button under a list that starts cut short. */
export function ShowMore({ open, onToggle, className }: { open: boolean; onToggle: () => void; className?: string }) {
  return (
    <div className={cn('-mt-px flex items-center justify-center py-4', className)}>
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="pf-btn prism prism-sheen inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm transition-transform duration-150 ease-out active:scale-[0.97]"
      >
        <span>{open ? 'Show less' : 'Show more'}</span>
        <ChevronDownIcon
          aria-hidden
          className={cn(
            'transition-transform duration-150 ease-out motion-reduce:transition-none',
            open && 'rotate-180'
          )}
          size={16}
        />
      </button>
    </div>
  );
}
