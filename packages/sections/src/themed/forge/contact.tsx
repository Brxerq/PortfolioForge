import type { VariantProps } from '@portfolioforge/engine';
import { LocalTime, socialIcon, socialTitle } from '@portfolioforge/themes/classic';
import type { ContactContent } from '../../contact/schema';
import { ForgeDoor } from './contact-door';
import { Heading } from './parts';

/** A lit door on the stage with one big button in it (the email, or the form); the links as small icons under it. */
export default function ForgeContact({ content, ctx }: VariantProps<ContactContent>) {
  const { email, location, timeZone, socials } = ctx.profile;
  return (
    <div className="forge-scene forge-contact" data-slot="panel">
      <Heading ctx={ctx} />
      <ForgeDoor email={email} form={content.showForm} t={ctx.strings.section} words={ctx.words} />
      {location ? (
        <p className="forge-label forge-where">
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
        <ul className="forge-door-links">
          {socials.map((item, i) => (
            <li key={item.href + i}>
              <a
                href={item.href}
                target={item.kind === 'email' ? undefined : '_blank'}
                rel={item.kind === 'email' ? undefined : 'noopener noreferrer'}
                className="forge-slot"
                aria-label={item.handle ? `${socialTitle(item.kind)}: ${item.handle}` : socialTitle(item.kind)}
                title={item.handle}
              >
                {socialIcon(item.kind)}
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
