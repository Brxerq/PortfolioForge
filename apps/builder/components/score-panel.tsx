'use client';
import { suggestions } from '../lib/score';
import type { SlotProps } from './slots/types';

/** The Score step. A placeholder for the Score workstream: it lists what the local checks find. */
export function ScorePanel({ config }: SlotProps) {
  const list = suggestions(config);
  return (
    <div className="pf-form">
      <h2>Score</h2>
      {list.length ? (
        <ul>
          {list.map((s) => (
            <li key={s.id}>{s.message}</li>
          ))}
        </ul>
      ) : (
        <p className="pf-field-hint">Nothing to improve was found.</p>
      )}
    </div>
  );
}
