import { messagesNow } from '../../i18n';
import type { Check } from '../types';

/** No email and no social link: a visitor has no way to reach the person. */
export const contact: Check = {
  id: 'contact',
  category: 'content',
  run: ({ profile }) =>
    profile.email || profile.socials.length
      ? []
      : [
          {
            id: 'contact-none',
            message: messagesNow().score.contact,
            weight: 4,
            path: 'profile.email'
          }
        ]
};
