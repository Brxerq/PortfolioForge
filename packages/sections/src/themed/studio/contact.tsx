import type { CSSProperties } from 'react';
import { ArrowUpRightIcon, MapPinIcon } from 'lucide-react';
import type { VariantProps } from '@portfolioforge/engine';
import type { Words } from '@portfolioforge/themes/words/studio';
import { LocalTime, socialIcon, socialTitle } from '@portfolioforge/themes/classic';
import { ContactForm } from '../../contact/form';
import type { ContactContent } from '../../contact/schema';
import { CvButton } from '../../cv-button';
import { Board, HeadTile, away, titleOf } from './kit';

/**
 * The close: one big tile of the second ink with the email huge, the place under it, the CV and the links as
 * buttons, and the form on its own card beside it.
 */
export default function StudioContact({ content, ctx }: VariantProps<ContactContent>) {
  const { email, location, timeZone, socials } = ctx.profile;
  const form = content.showForm && email;
  return (
    <Board className="st-contact">
      <HeadTile ctx={{ headingId: ctx.headingId, title: titleOf(ctx, 'contact') }} />
      <div className="st-tile st-contact-field" data-tile="2" data-form={form ? '' : undefined}>
        <div className="st-contact-main">
          <p className="st-label">{(ctx.words as Words).letsTalk}</p>
          {email ? (
            <a href={`mailto:${email}`} className="st-email" style={{ '--st-chars': email.length } as CSSProperties}>
              {email}
            </a>
          ) : null}
          {location ? (
            <p className="st-meta inline-flex items-center gap-2" dir="auto">
              <MapPinIcon aria-hidden className="size-5" />
              {location}
              {timeZone ? (
                <>
                  {' · '}
                  <LocalTime timeZone={timeZone} />
                </>
              ) : null}
            </p>
          ) : null}
          <div className="st-contact-links">
            <CvButton ctx={ctx} className="pf-btn st-cta" boxClassName="st-cv" />
            {socials.length ? (
              <ul className="st-socials">
                {socials.map((s, i) => (
                  <li key={s.href + i}>
                    <a
                      href={s.href}
                      {...(s.kind === 'email' ? {} : away(s.href))}
                      aria-label={`${socialTitle(s.kind)} (${s.handle})`}
                      className="st-pill"
                    >
                      {socialIcon(s.kind)}
                      <span aria-hidden>{socialTitle(s.kind)}</span>
                      <ArrowUpRightIcon aria-hidden className="st-flip-x size-4" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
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
