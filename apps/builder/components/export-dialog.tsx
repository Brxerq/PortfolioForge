'use client';
import { useEffect, useRef } from 'react';
import type { SlotProps } from './slots/types';

/** The Export dialog. A placeholder for the Export workstream: it has nothing to export yet. */
export function ExportDialog({ onClose }: SlotProps & { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => dialog.current?.showModal(), []);
  return (
    <dialog ref={dialog} className="pf-wizard" aria-labelledby="pf-export-title" onClose={onClose}>
      <form method="dialog" className="pf-form">
        <h2 id="pf-export-title">Export</h2>
        <p className="pf-field-hint">There is nothing to export yet.</p>
        <div className="pf-actions">
          <button type="submit" className="pf-button">
            Close
          </button>
        </div>
      </form>
    </dialog>
  );
}
