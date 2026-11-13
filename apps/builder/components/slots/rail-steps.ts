import { Gauge } from 'lucide-react';
import { ScorePanel } from '../score-panel';
import type { RailStep } from './types';

/** Steps in the rail after Profile, Site, Design and AI helper. Add a line to add a step. */
export const RAIL_STEPS: RailStep[] = [{ id: 'score', label: 'Score', icon: Gauge, Component: ScorePanel }];
