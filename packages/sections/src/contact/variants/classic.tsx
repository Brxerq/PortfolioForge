import { MailIcon, MapPinIcon } from 'lucide-react';
import type { VariantProps } from '@portfolioforge/engine';
import {
  IntroItem,
  IntroItemContent,
  IntroItemIcon,
  IntroItemLink,
  LocalTime,
  Panel,
  PanelContent,
  PanelHeading
} from '@portfolioforge/themes/classic';
import { ContactForm } from '../form';
import type { ContactContent } from '../schema';

export default function Classic({ content, ctx }: VariantProps<ContactContent>) {
  const { email, location, timeZone } = ctx.profile;
  return (
    <Panel>
      <PanelHeading id={ctx.headingId.replace(/-title$/, '')} title={ctx.title ?? 'Contact'} />

      {email || location ? (
        <PanelContent className="grid gap-y-2.5 border-b border-line">
          {email ? (
            <IntroItem>
              <IntroItemIcon>
                <MailIcon />
              </IntroItemIcon>
              <IntroItemContent>
                <IntroItemLink href={`mailto:${email}`}>{email}</IntroItemLink>
              </IntroItemContent>
            </IntroItem>
          ) : null}
          {location ? (
            <IntroItem>
              <IntroItemIcon>
                <MapPinIcon />
              </IntroItemIcon>
              <IntroItemContent>
                {location}
                {timeZone ? (
                  <>
                    {' · '}
                    <LocalTime timeZone={timeZone} />
                  </>
                ) : null}
              </IntroItemContent>
            </IntroItem>
          ) : null}
        </PanelContent>
      ) : null}

      {content.showForm && email ? (
        <ContactForm email={email} t={ctx.strings.section} action={content.form?.action} />
      ) : null}
    </Panel>
  );
}
