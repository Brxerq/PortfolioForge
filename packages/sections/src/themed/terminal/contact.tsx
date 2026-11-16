import type { VariantProps } from '@portfolioforge/engine';
import { LocalTime } from '@portfolioforge/themes/classic';
import { ContactForm } from '../../contact/form';
import type { ContactContent } from '../../contact/schema';
import { CvButton } from '../../cv-button';
import { Head, Key, Screen, wordsOf } from './kit';

/**
 * `$ mail <email>`: the shared form drawn as a compose prompt (To:, then the fields as prompt lines). Without the
 * form, the mail link; then the location and the local time.
 */
export default function TerminalContact({ content, ctx }: VariantProps<ContactContent>) {
  const { email, location, timeZone } = ctx.profile;
  return (
    <Screen>
      <Head ctx={ctx} />
      <CvButton ctx={ctx} className="pf-btn" />
      {email ? (
        <p className="term-out">
          <span>
            <Key name={wordsOf(ctx).to} />
            <a href={`mailto:${email}`}>
              <bdi dir="ltr">{email}</bdi>
            </a>
          </span>
        </p>
      ) : null}
      {content.showForm && email ? (
        <div data-slot="panel" className="term-compose term-block">
          <ContactForm email={email} t={ctx.strings.section} action={content.form?.action} />
        </div>
      ) : null}
      {location ? (
        <div className="term-out">
          <p className="term-facts">
            <span className="term-arrow" aria-hidden>
              ▸{' '}
            </span>
            {location}
            {timeZone ? (
              <span className="term-dim">
                {' · '}
                <LocalTime timeZone={timeZone} />
              </span>
            ) : null}
          </p>
        </div>
      ) : null}
    </Screen>
  );
}
