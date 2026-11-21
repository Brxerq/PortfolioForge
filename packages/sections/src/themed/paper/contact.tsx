import type { CSSProperties } from 'react';
import type { VariantProps } from '@portfolioforge/engine';
import { LocalTime, socialTitle } from '@portfolioforge/themes/classic';
import { ContactForm } from '../../contact/form';
import type { ContactContent } from '../../contact/schema';
import { CvButton } from '../../cv-button';
import { PaperHeading, PaperPanel, paperWords } from './kit';

/**
 * Letters: the address large in the serif, the place and time, the CV and the links as words on the start side;
 * the form as a cut-out coupon on the end side.
 */
export default function Letters({ content, ctx }: VariantProps<ContactContent>) {
  const { email, location, timeZone, socials, name } = ctx.profile;
  const words = paperWords(ctx);
  const names = ctx.strings.shell.socials as Record<string, string>;
  const links = socials.filter((s) => s.kind !== 'email');
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} kind="contact" opener="running" />
      <div className="pp-letters">
        <div className="pp-letters-text">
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
          {ctx.cv || links.length ? (
            <div className="pp-actions">
              <CvButton ctx={ctx} className="pf-btn" boxClassName="pp-cv" />
              {links.map((item, i) => (
                <a key={item.href + i} href={item.href} title={item.handle} target="_blank" rel="noopener noreferrer">
                  {names[item.kind] ?? socialTitle(item.kind)}
                  <span className="sr-only">{ctx.strings.section.newTab}</span>
                </a>
              ))}
            </div>
          ) : null}
        </div>
        {content.showForm && email ? (
          <div className="pp-letter-form">
            <p className="pp-kicker pp-to">
              {words.to}: <bdi>{name}</bdi>
            </p>
            <ContactForm email={email} t={ctx.strings.section} action={content.form?.action} />
          </div>
        ) : null}
      </div>
    </PaperPanel>
  );
}
