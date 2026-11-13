import { WizardName } from '../wizard-name';
import type { WizardStep } from './types';

/** The welcome wizard's steps, in order. Add a line to add a step; every step can be skipped. */
export const WIZARD_STEPS: WizardStep[] = [{ id: 'name', title: 'Start your portfolio', Component: WizardName }];
