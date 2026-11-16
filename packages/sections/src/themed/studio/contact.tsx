import type { CSSProperties } from 'react';
import { MapPinIcon } from 'lucide-react';
import type { VariantProps } from '@portfolioforge/engine';
import type { Words } from '@portfolioforge/themes/words/studio';
import { LocalTime, socialIcon, socialTitle } from '@portfolioforge/themes/classic';
import { ContactForm } from '../../contact/form';
import type { ContactContent } from '../../contact/schema';
import { CvButton } from '../../cv-button';
import { Board, HeadTile, away, titleOf } from './kit';

/** The close, on the ink: the email set as display type across the field, the place and the links under it. */
export default function StudioContact({ content, ctx }: VariantProps<ContactContent>) {
  const { email, location, timeZone, socials } = ctx.profile;
  return (
    <Board className="st-contact">
      <HeadTile ctx={{ headingId: ctx.headingId, title: titleOf(ctx, 'contact') }} />
      <CvButton ctx={ctx} className="pf-btn st-cta" />
      <p className="st-lede st-rise">{(ctx.words as Words).letsTalk}</p>
      {email ? (
        <a
          href={`mailto:${email}`}
          className="st-email st-rise"
          style={{ '--st-chars': email.length } as CSSProperties}
        >
          {email}
        </a>
      ) : null}
      <div className="st-contact-foot">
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
        {socials.length ? (
          <ul className="st-socials">
            {socials.map((s, i) => (
              <li key={s.href + i}>
                <a
                  href={s.href}
                  {...(s.kind === 'email' ? {} : away(s.href))}
                  aria-label={`${socialTitle(s.kind)} (${s.handle})`}
                  className="st-social-icon"
                >
                  {socialIcon(s.kind)}
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      {content.showForm && email ? (
        <div className="st-form">
          <ContactForm email={email} t={ctx.strings.section} action={content.form?.action} />
        </div>
      ) : null}
    </Board>
  );
}
