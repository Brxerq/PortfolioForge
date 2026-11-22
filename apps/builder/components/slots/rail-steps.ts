import { FileText, Gauge, Languages } from 'lucide-react';
import { Readme, ReadmePreview } from '../readme';
import { Score } from '../score';
import { Translate } from '../translate';
import type { RailStep } from './types';

/** Steps in the rail after Profile, Site, Design and AI helper. Add a line to add a step. */
export const RAIL_STEPS: RailStep[] = [
  { id: 'score', label: 'Score', icon: Gauge, Component: Score },
  { id: 'translate', label: 'Translate', icon: Languages, Component: Translate },
  { id: 'readme', label: 'GitHub README', icon: FileText, Component: Readme, Stage: ReadmePreview }
];
