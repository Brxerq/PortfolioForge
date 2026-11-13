import { FolderOutput } from 'lucide-react';
import { ExportDialog } from '../export-dialog';
import type { BarAction } from './types';

/** Buttons in the top bar after "Save to site". Add a line to add a button and its dialog. */
export const BAR_ACTIONS: BarAction[] = [{ id: 'export', label: 'Export', icon: FolderOutput, Dialog: ExportDialog }];
