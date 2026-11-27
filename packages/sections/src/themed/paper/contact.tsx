import type { VariantProps } from '@portfolioforge/engine';
import { socialTitle } from '@portfolioforge/themes/classic';
import { ContactForm } from '../../contact/form';
import type { ContactContent } from '../../contact/schema';
import { CvButton } from '../../cv-button';
import { away, host, PaperHeading, PaperPanel, paperWords } from './kit';

/**
 * Letters: the address large in the display type, the availability and the CV, the form under them on 7/12; the
 * links as a ledger on 5/12, each network on the start side and its handle on the end.
 */
export default function Letters({ content, ctx }: VariantProps<ContactContent>) {
  const { email, socials, name, availability } = ctx.profile;
  const words = paperWords(ctx);
  const names = ctx.strings.shell.socials as Record<string, string>;
  const links = socials.filter((s) => s.kind !== 'email');
  // The availability is said once: here only when no hero says it.
  const heroSaysIt = ctx.sections.some(
    (s) => s.kind === 'hero' && (s.content as { showAvailability?: boolean }).showAvailability
  );
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} kind="contact" />
      <div className="pp-letters" data-links={links.length ? '' : undefined}>
        <div className="pp-letters-text">
          {email ? (
            // A break, if one is needed, comes after the "@".
            <p className="pp-address">
              <a href={`mailto:${email}`} className="pp-grow">
                {email.slice(0, email.lastIndexOf('@') + 1)}
                <wbr />
                {email.slice(email.lastIndexOf('@') + 1)}
              </a>
            </p>
          ) : null}
          {availability && !heroSaysIt ? (
            <p className="pp-availability">
              <bdi>{availability}</bdi>
            </p>
          ) : null}
          <CvButton ctx={ctx} className="pf-btn" boxClassName="pp-cv" />
          {content.showForm && email ? (
            <div className="pp-letter-form">
              <p className="pp-label pp-to">
                {words.to}: <bdi>{name}</bdi>
              </p>
              <ContactForm email={email} t={ctx.strings.section} action={content.form?.action} />
            </div>
          ) : null}
        </div>
        {links.length ? (
          <ul className="pp-ledger pp-handles">
            {links.map((item, i) => {
              const network = names[item.kind] ?? socialTitle(item.kind);
              return (
                <li key={item.href + i}>
                  <span>{network}</span>
                  <a href={item.href} className="pp-grow" {...away(item.href)}>
                    <span className="sr-only">{network}: </span>
                    <bdi dir="ltr">{item.handle || host(item.href)}</bdi>
                    {away(item.href).target ? <span className="sr-only">{ctx.strings.section.newTab}</span> : null}
                  </a>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
    </PaperPanel>
  );
}
