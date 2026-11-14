import type { VariantProps } from '@portfolioforge/engine';
import { LocalTime } from '@portfolioforge/themes/classic';
import { ContactForm } from '../../contact/form';
import type { ContactContent } from '../../contact/schema';
import { PaperHeading, PaperPanel, paperWords } from './kit';

/** The "Letters" box at the end: "Write to", the address large in the serif, the place; the form as a letter. */
export default function Letters({ content, ctx }: VariantProps<ContactContent>) {
  const { email, location, timeZone } = ctx.profile;
  const words = paperWords(ctx);
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} title="Contact" />
      <div className="pp-letters">
        {email ? (
          <>
            <p className="pp-kicker">{words.writeTo}</p>
            <p className="pp-address">
              <a href={`mailto:${email}`}>{email}</a>
            </p>
          </>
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
            <ContactForm email={email} t={ctx.strings.section} />
          </div>
        ) : null}
      </div>
    </PaperPanel>
  );
}
