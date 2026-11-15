import { MapPinIcon } from 'lucide-react';
import type { VariantProps } from '@portfolioforge/engine';
import type { Words } from '@portfolioforge/themes/words/studio';
import { LocalTime, socialIcon, socialTitle } from '@portfolioforge/themes/classic';
import { ContactForm } from '../../contact/form';
import type { ContactContent } from '../../contact/schema';
import { Board, tones, titleOf } from './kit';

/** The closing tile: the page ends on one full colour block with a huge line, the email and the socials. */
export default function StudioContact({ content, tokens, ctx }: VariantProps<ContactContent>) {
  const { email, location, timeZone, socials } = ctx.profile;
  const id = ctx.headingId.replace(/-title$/, '');
  return (
    <Board>
      <div data-tile="f" data-tone={tones(tokens)(0)} className="st-closing">
        <h2 id={ctx.headingId} data-st-head="" data-slot="panel-title">
          <a href={`#${id}`}>{titleOf(ctx, 'contact')}</a>
        </h2>
        <p className="st-shout">{(ctx.words as Words).letsTalk}</p>
        {email ? (
          <a href={`mailto:${email}`} className="st-email">
            {email}
          </a>
        ) : null}
        {location ? (
          <p className="st-small inline-flex items-center gap-2">
            <MapPinIcon aria-hidden className="size-4" />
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
          <ul className="st-icon-row">
            {socials.map((s, i) => (
              <li key={s.href + i}>
                <a
                  href={s.href}
                  target={s.kind === 'email' ? undefined : '_blank'}
                  rel={s.kind === 'email' ? undefined : 'noopener noreferrer'}
                  aria-label={`${socialTitle(s.kind)} (${s.handle})`}
                  className="st-icon"
                >
                  {socialIcon(s.kind)}
                </a>
              </li>
            ))}
          </ul>
        ) : null}
        {content.showForm && email ? (
          <div className="st-paper st-form">
            <ContactForm email={email} t={ctx.strings.section} />
          </div>
        ) : null}
      </div>
    </Board>
  );
}
