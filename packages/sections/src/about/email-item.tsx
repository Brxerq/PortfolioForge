'use client';
import { useState } from 'react';
import { CheckIcon, CopyIcon, MailIcon } from 'lucide-react';
import type { SectionStrings } from '@portfolioforge/themes';
import { IntroItem, IntroItemContent, IntroItemIcon, IntroItemLink } from '@portfolioforge/themes/classic';

export function EmailItem({ email, t }: { email: string; t: SectionStrings }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // no clipboard access (old browser, blocked permission): the address is still on screen to select
    }
  }

  return (
    <IntroItem className="!gap-0">
      <IntroItemIcon className="me-4">
        <MailIcon />
      </IntroItemIcon>
      <IntroItemContent>
        <IntroItemLink href={`mailto:${email}`}>{email}</IntroItemLink>
      </IntroItemContent>
      <button
        type="button"
        onClick={copy}
        aria-label={t.copyEmail}
        className="relative ms-2 flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-[color,background-color] duration-150 hover:bg-accent-muted hover:text-foreground [&_svg]:size-3.5"
      >
        {/* the hit area is larger than the icon */}
        <span aria-hidden className="absolute -inset-2" />
        {copied ? <CheckIcon className="text-[var(--success)]" /> : <CopyIcon />}
      </button>
      <span className="sr-only" role="status">
        {copied ? t.emailCopied : ''}
      </span>
    </IntroItem>
  );
}
