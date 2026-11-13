'use client';
import { AiConnect } from './ai-connect';
import { CvImport } from './cv-import';

/** The AI helper step: the connection, and "Fill from my CV". */
export function AiHelper() {
  return (
    <div className="pf-form">
      <h2>AI helper</h2>
      <AiConnect />
      <CvImport />
    </div>
  );
}
