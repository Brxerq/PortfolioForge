'use client';
import { useT } from '../lib/i18n';
import { AiConnect } from './ai-connect';
import { CvImport } from './cv-import';

/** The AI helper step: the connection, and "Fill from my CV". */
export function AiHelper() {
  const t = useT();
  return (
    <div className="pf-form">
      <h2>{t.ai.title}</h2>
      <AiConnect />
      <CvImport />
    </div>
  );
}
