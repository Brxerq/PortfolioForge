'use client';
import { useMemo } from 'react';
import { CATEGORIES, combine, localScore, type Category } from '../lib/score';
import { stepFor } from '../lib/score/go';
import type { SlotProps } from './slots/types';
import './score.css';

const CATEGORY_LABELS: Record<Category, string> = {
  content: 'Content',
  seo: 'SEO',
  accessibility: 'Accessibility',
  design: 'Design'
};

/** The Score step: the score, its categories, and what to do, each one a jump to its field. */
export function Score({ config, go }: SlotProps) {
  const score = useMemo(() => combine(localScore(config)), [config]);
  return (
    <div className="pf-form pf-score">
      <h2>Score</h2>
      <p className="pf-score-total" role="status">
        <span className="pf-score-number">{score.total}</span> of 100
      </p>
      {!score.ai && <p className="pf-field-hint">Local checks only</p>}
      <dl className="pf-score-categories">
        {CATEGORIES.map((c) => (
          <div key={c}>
            <dt>{CATEGORY_LABELS[c]}</dt>
            <dd>
              {score.categories[c]}
              <span className="pf-visually-hidden"> of 100</span>
            </dd>
          </div>
        ))}
      </dl>
      <h3>Suggestions</h3>
      {score.suggestions.length ? (
        <ul className="pf-score-list">
          {score.suggestions.map((s) => (
            <li key={s.id}>
              {s.path && stepFor(config, s.path) ? (
                <button type="button" className="pf-score-item" onClick={() => go(s.path!)}>
                  {s.message}
                </button>
              ) : (
                <span className="pf-score-item">{s.message}</span>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p>Your portfolio passes every local check.</p>
      )}
    </div>
  );
}
