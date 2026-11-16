import type { CSSProperties } from 'react';
import type { VariantProps } from '@portfolioforge/engine';
import { LocalTime } from '@portfolioforge/themes/classic';
import { ContactForm } from '../../contact/form';
import type { ContactContent } from '../../contact/schema';
import { CvButton } from '../../cv-button';
import { PaperHeading, PaperPanel, paperWords } from './kit';

/** The "Letters" box at the end: the address large in the serif, the place; the form as a letter. */
export default function Letters({ content, ctx }: VariantProps<ContactContent>) {
  const { email, location, timeZone } = ctx.profile;
  const words = paperWords(ctx);
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} kind="contact" opener="centred" />
      <CvButton ctx={ctx} className="pf-btn" />
      <div className="pp-letters">
        {email ? (
          // Sized from its length to fit the column; a break, if one is needed, comes after the "@".
          <p className="pp-address" style={{ '--pp-len': email.length } as CSSProperties}>
            <a href={`mailto:${email}`}>
              {email.slice(0, email.lastIndexOf('@') + 1)}
              <wbr />
              {email.slice(email.lastIndexOf('@') + 1)}
            </a>
          </p>
        ) : null}
        {location ? (
          <p className="pp-label">
            {location}
            {timeZone ? (
              <>
                {' · '}
                <LocalTime timeZone={timeZone} />
              </>
            ) : null}
          </p>
        ) : null}
        {content.showForm && email ? (
          <div className="pp-letter-form">
            <p className="pp-label pp-to">
              {words.to}: <bdi dir="ltr">{email}</bdi>
            </p>
            <ContactForm email={email} t={ctx.strings.section} action={content.form?.action} />
          </div>
        ) : null}
      </div>
    </PaperPanel>
  );
}
