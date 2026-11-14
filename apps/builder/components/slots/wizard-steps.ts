import { WizardName } from '../wizard-name';
import { WizardTheme } from '../wizard-theme';
import type { WizardStep } from './types';

/** The welcome wizard's steps, in order. Add a line to add a step; every step can be skipped. */
export const WIZARD_STEPS: WizardStep[] = [
  { id: 'name', title: 'Start your portfolio', Component: WizardName },
  { id: 'theme', title: 'Pick a theme', Component: WizardTheme }
];
