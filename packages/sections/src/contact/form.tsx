'use client';
// The note opens in the visitor's own mail app, already written. Nothing is sent to any service.
// shortcut: no "sent" check is possible with mailto; add a form service field to the schema to send in place.
import { useState } from 'react';
import { cn } from '@portfolioforge/themes/classic';

// 16px text on a phone: iOS zooms the page when a smaller field takes focus.
const field =
  'w-full rounded-md border border-border bg-popover px-3 py-2.5 text-base font-normal text-foreground outline-none transition-[border-color,box-shadow] duration-150 hover:border-muted-foreground/50 focus-visible:border-[var(--link-color)] focus-visible:ring-2 focus-visible:ring-[color:color-mix(in_oklab,var(--link-color)_25%,transparent)] md:text-sm';
const label = 'grid gap-1.5 text-sm font-medium';

export function ContactForm({ email }: { email: string }) {
  const [mailto, setMailto] = useState<string>();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.reportValidity()) return;
    const d = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const q = (o: Record<string, string>) => new URLSearchParams(o).toString().replace(/\+/g, '%20');
    const href = `mailto:${email}?${q({
      subject: `Portfolio: message from ${d.name ?? ''}`,
      body: `${d.message ?? ''}\n\n${d.name ?? ''} (${d.email ?? ''})`
    })}`;
    setMailto(href);
    window.location.href = href;
  }

  return (
    <form
      onSubmit={onSubmit}
      onInput={() => setMailto(undefined)}
      className="grid gap-4 p-4 sm:grid-cols-2"
      data-contact
    >
      <label className={label}>
        Name
        <input
          name="name"
          type="text"
          autoComplete="name"
          required
          maxLength={120}
          data-slot="field"
          className={field}
        />
      </label>
      <label className={label}>
        Email
        <input
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          maxLength={200}
          data-slot="field"
          className={field}
        />
      </label>
      <label className={cn(label, 'sm:col-span-2')}>
        Message
        <textarea
          data-slot="field"
          name="message"
          rows={5}
          required
          maxLength={5000}
          className={cn(field, 'min-h-28 resize-y')}
        />
      </label>
      <div className="flex flex-wrap items-center gap-x-4 sm:col-span-2 sm:flex-row-reverse">
        <button
          type="submit"
          className="pf-btn inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-foreground px-5 py-2 text-sm font-medium text-background transition-[opacity,transform] hover:opacity-90 active:scale-[0.98] sm:w-auto"
        >
          Send message
        </button>
        {/* Always mounted: it is the live region. The space above it is only there when it has text. */}
        <p
          className="mt-3 min-w-0 flex-1 basis-60 text-sm text-pretty text-muted-foreground empty:mt-0 sm:mt-0"
          role="status"
          aria-live="polite"
        >
          {mailto ? (
            <>
              Your mail app opens with the note. Nothing opened?{' '}
              <a className="link" href={mailto}>
                Try again
              </a>
              , or write to {email}.
            </>
          ) : null}
        </p>
      </div>
    </form>
  );
}
