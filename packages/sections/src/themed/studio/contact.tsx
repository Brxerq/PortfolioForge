import type { CSSProperties } from 'react';
import type { VariantProps } from '@portfolioforge/engine';
import { socialTitle } from '@portfolioforge/themes/classic';
import { ContactForm } from '../../contact/form';
import type { ContactContent } from '../../contact/schema';
import { CvButton } from '../../cv-button';
import { Board, Crop, HeadTile, away, headOf } from './kit';

/**
 * The close: one sheet of the second ink with crop marks, the status, the email across its width, the social links as
 * plain pills at the start and the CV button at the end, as the reference (the hero says the place); the form, when
 * shown, on its own card beside it.
 */
export default function StudioContact({ content, ctx }: VariantProps<ContactContent>) {
  const { email, socials, availability } = ctx.profile;
  const form = content.showForm && email;
  const links = socials.filter((s) => s.kind !== 'email');
  return (
    <Board className="st-contact">
      <HeadTile ctx={headOf(ctx, 'contact')} />
      <div className="st-tile st-contact-field" data-tile="2" data-form={form ? '' : undefined}>
        <Crop />
        <div className="st-contact-main">
          {availability ? (
            <p className="st-status" dir="auto">
              {availability}
            </p>
          ) : null}
          {email ? (
            <a href={`mailto:${email}`} className="st-email" style={{ '--st-chars': email.length } as CSSProperties}>
              {email}
            </a>
          ) : null}
          <div className="st-contact-links">
            {links.length ? (
              <ul className="st-socials">
                {links.map((s, i) => (
                  <li key={s.href + i}>
                    <a
                      href={s.href}
                      {...away(s.href)}
                      aria-label={`${socialTitle(s.kind)} (${s.handle})`}
                      className="st-pill"
                    >
                      <span aria-hidden>{socialTitle(s.kind)}</span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
            <CvButton ctx={ctx} className="pf-btn st-cta" boxClassName="st-cv" />
          </div>
        </div>
        {form ? (
          <div className="st-tile st-form">
            <ContactForm email={email} t={ctx.strings.section} action={content.form?.action} />
          </div>
        ) : null}
      </div>
    </Board>
  );
}
