'use client';
import { useT } from '../lib/i18n';
import { AiConnect } from './ai-connect';
import { CvImport } from './cv-import';
import type { SlotProps } from './slots/types';

/** The AI helper step: the connection, and "Fill from my CV". `go` opens a field from its missing list. */
export function AiHelper({ go }: Pick<SlotProps, 'go'>) {
  const t = useT();
  return (
    <div className="pf-form">
      <h2>{t.ai.title}</h2>
      <AiConnect />
      <CvImport go={go} />
    </div>
  );
}
