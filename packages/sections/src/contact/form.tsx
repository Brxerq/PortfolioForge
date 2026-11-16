'use client';
// With `action` the form posts to that service (Formspree, Web3Forms, Getform), as FormData with
// Accept: application/json. Without it, or when the post fails, the note opens in the visitor's own mail app.
import { useState } from 'react';
import type { SectionStrings } from '@portfolioforge/themes';
import { cn } from '@portfolioforge/themes/classic';
import { fill } from '../fill';

// 16px text on a phone: iOS zooms the page when a smaller field takes focus.
const field =
  'w-full rounded-md border border-border bg-popover px-3 py-2.5 text-base font-normal text-foreground outline-none transition-[border-color,box-shadow] duration-150 hover:border-muted-foreground/50 focus-visible:border-[var(--link-color)] focus-visible:ring-2 focus-visible:ring-[color:color-mix(in_oklab,var(--link-color)_25%,transparent)] md:text-sm';
const label = 'grid gap-1.5 text-sm font-medium';

type Status = 'idle' | 'sending' | 'sent' | 'failed';

/** The address without its query: a service key such as ?access_key=… goes in the body, never next to the visitor's words. */
export function splitAction(action: string): { url: string; extra: [string, string][] } {
  const u = new URL(action);
  const extra = [...u.searchParams.entries()];
  u.search = '';
  return { url: u.toString(), extra };
}

/** The honeypot's name: no autofill knows it, so it stays empty for people and only bots fill it. */
export const HONEYPOT = 'pf_hp_field';
/** The visitor's own fields: a query parameter of the same name never replaces them. */
const VISITOR = new Set(['name', 'email', 'message']);

/** Posts the form to the service. A filled honeypot is a bot: report "sent" and send nothing. */
export async function sendForm(action: string, body: FormData): Promise<'sent' | 'failed'> {
  if (body.get(HONEYPOT)) return 'sent';
  body.delete(HONEYPOT);
  try {
    const { url, extra } = splitAction(action);
    for (const [k, v] of extra) if (!VISITOR.has(k)) body.set(k, v);
    const res = await fetch(url, { method: 'POST', body, headers: { Accept: 'application/json' } });
    return res.ok ? 'sent' : 'failed';
  } catch {
    return 'failed';
  }
}

export function ContactForm({ email, t, action }: { email: string; t: SectionStrings; action?: string }) {
  const [mailto, setMailto] = useState<string>();
  const [status, setStatus] = useState<Status>('idle');

  const mailtoOf = (d: Record<string, string>) => {
    const q = (o: Record<string, string>) => new URLSearchParams(o).toString().replace(/\+/g, '%20');
    return `mailto:${email}?${q({
      subject: fill(t.mailSubject, { name: d.name ?? '' }),
      body: `${d.message ?? ''}

${d.name ?? ''} (${d.email ?? ''})`
    })}`;
  };

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.reportValidity()) return;
    const body = new FormData(form);
    const d = Object.fromEntries(body) as Record<string, string>;
    const href = mailtoOf(d);
    setMailto(href);
    if (!action) {
      window.location.href = href;
      return;
    }
    setStatus('sending');
    const result = await sendForm(action, body);
    setStatus(result);
    if (result === 'sent') form.reset();
  }

  return (
    <form
      onSubmit={onSubmit}
      onInput={() => {
        setMailto(undefined);
        setStatus((v) => (v === 'sent' ? v : 'idle'));
      }}
      className="grid gap-4 p-4 sm:grid-cols-2"
      data-contact
    >
      <label className={label}>
        {t.name}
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
        {t.email}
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
        {t.message}
        <textarea
          data-slot="field"
          name="message"
          rows={5}
          required
          maxLength={5000}
          className={cn(field, 'min-h-28 resize-y')}
        />
      </label>
      {action ? (
        <div aria-hidden="true" className="sr-only">
          <input name={HONEYPOT} type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
        </div>
      ) : null}
      <div className="flex flex-wrap items-center gap-x-4 sm:col-span-2 sm:flex-row-reverse">
        <button
          type="submit"
          disabled={status === 'sending'}
          className="pf-btn inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-foreground px-5 py-2 text-sm font-medium text-background transition-[opacity,transform] hover:opacity-90 active:scale-[0.98] sm:w-auto"
        >
          {t.send}
        </button>
        {/* Always mounted: it is the live region. The space above it is only there when it has text. */}
        <p
          className="mt-3 min-w-0 flex-1 basis-60 text-sm text-pretty text-muted-foreground empty:mt-0 sm:mt-0"
          role="status"
          aria-live="polite"
        >
          {action ? (
            status === 'sending' ? (
              t.sending
            ) : status === 'sent' ? (
              t.sent
            ) : status === 'failed' ? (
              <>
                {t.sendFailed}{' '}
                <a className="link" href={mailto}>
                  {t.writeByMail}
                </a>
              </>
            ) : null
          ) : mailto ? (
            <>
              {t.mailOpens}{' '}
              <a className="link" href={mailto}>
                {t.tryAgain}
              </a>
              {fill(t.writeTo, { email })}
            </>
          ) : null}
        </p>
      </div>
    </form>
  );
}
