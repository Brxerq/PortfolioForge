'use client';
import { useId, useState } from 'react';
import type { SectionStrings } from '@portfolioforge/themes';
import type { Words } from '@portfolioforge/themes/words/forge';
import { ContactForm } from '../../contact/form';

/** The door's button: it opens the form on the stage under the door, or, without a form, writes an email. */
export function ForgeDoor({
  email,
  form,
  t,
  words
}: {
  email?: string;
  form: boolean;
  t: SectionStrings;
  words: Record<string, string>;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  if (!email) return null;
  return (
    <>
      <div className="forge-door">
        {form ? (
          <button
            type="button"
            className="pf-btn forge-btn"
            aria-expanded={open}
            aria-controls={id}
            onClick={() => setOpen(!open)}
          >
            {(words as Words).writeMessage}
          </button>
        ) : (
          <a className="pf-btn forge-btn" href={`mailto:${email}`}>
            {email}
          </a>
        )}
      </div>
      {form ? (
        <div id={id} className="forge-form forge-narrow" hidden={!open}>
          <p className="forge-label">
            <a href={`mailto:${email}`}>{email}</a>
          </p>
          <ContactForm email={email} t={t} />
        </div>
      ) : null}
    </>
  );
}
