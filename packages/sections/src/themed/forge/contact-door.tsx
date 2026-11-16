'use client';
import { useId, useState } from 'react';
import type { SectionStrings } from '@portfolioforge/themes';
import type { Words } from '@portfolioforge/themes/words/forge';
import { ContactForm } from '../../contact/form';

/** The email as one large line; with a form, a button under it opens the form in place. */
export function ForgeReach({
  email,
  form,
  action,
  t,
  words
}: {
  email?: string;
  form: boolean;
  action?: string;
  t: SectionStrings;
  words: Record<string, string>;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  if (!email) return null;
  return (
    <div className="forge-reach">
      <a className="forge-email" href={`mailto:${email}`}>
        {email}
      </a>
      {form ? (
        <>
          <button
            type="button"
            className="pf-btn forge-btn"
            aria-expanded={open}
            aria-controls={id}
            onClick={() => setOpen(!open)}
          >
            {(words as Words).writeMessage}
          </button>
          <div id={id} className="forge-form" hidden={!open}>
            <ContactForm email={email} t={t} action={action} />
          </div>
        </>
      ) : null}
    </div>
  );
}
