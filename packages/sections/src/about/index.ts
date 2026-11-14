import { defineSection } from '@portfolioforge/engine';
import { aboutDefaults, aboutSchema } from './schema';
import Classic from './variants/classic';

export const about = defineSection({
  kind: 'about',
  label: 'Overview',
  aiGuide:
    'Short overview lines of what the person does now, each with an icon and an optional place ("text @ place"). Good: three to six short lines in the person\'s words. Location, email and availability come from the profile, not from here.',
  schema: aboutSchema,
  defaults: aboutDefaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
