import type { VariantProps } from '@portfolioforge/engine';
import { LocalTime, socialIcon, socialTitle } from '@portfolioforge/themes/classic';
import type { ContactContent } from '../../contact/schema';
import { ForgeReach } from './contact-door';
import { Heading } from './parts';
import { CvButton } from '../../cv-button';

/** The email as one large line (and the form behind a button); where the person is and their links under it. */
export default function ForgeContact({ content, ctx }: VariantProps<ContactContent>) {
  const { email, location, timeZone, socials } = ctx.profile;
  return (
    <div className="forge-scene forge-contact" data-slot="panel">
      <Heading ctx={ctx} />
      <CvButton ctx={ctx} className="pf-btn forge-btn" />
      <ForgeReach
        email={email}
        form={content.showForm}
        action={content.form?.action}
        t={ctx.strings.section}
        words={ctx.words}
      />
      {location ? (
        <p className="forge-label forge-where" dir="auto">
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
        <ul className="forge-links">
          {socials
            .filter((item) => !(email && item.kind === 'email'))
            .map((item, i) => (
              <li key={item.href + i}>
                <a
                  href={item.href}
                  target={item.kind === 'email' ? undefined : '_blank'}
                  rel={item.kind === 'email' ? undefined : 'noopener noreferrer'}
                >
                  {socialIcon(item.kind)}
                  <span>{socialTitle(item.kind)}</span>
                  <span className="sr-only">
                    {item.handle ? `: ${item.handle}` : ''}
                    {item.kind === 'email' ? '' : ` ${ctx.strings.section.newTab}`}
                  </span>
                </a>
              </li>
            ))}
        </ul>
      ) : null}
    </div>
  );
}
