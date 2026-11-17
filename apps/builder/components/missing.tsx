'use client';
import { useId, useMemo } from 'react';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { useLang, useT } from '../lib/i18n';
import { stepFor } from '../lib/score/go';
import { missing } from '../lib/score/missing';
import './score.css';

/**
 * The missing list: what the page still lacks, each item a jump to its field. Drawn from the config as it is, so
 * an item goes when its field is filled and the list is the same after a reload. Nothing shows when nothing lacks.
 */
export function MissingList({ config, go }: { config: PortfolioConfig; go: (path: string) => void }) {
  const t = useT().score;
  // The items are written in the builder's language: a switch writes them again.
  const lang = useLang();
  const id = useId();
  const items = useMemo(() => missing(config), [config, lang]);
  if (!items.length) return null;
  return (
    <>
      <h3 id={id} className="pf-missing-title">
        {t.missing}
      </h3>
      <ul className="pf-score-list" aria-labelledby={id}>
        {items.map((m) => (
          <li key={m.id}>
            {m.path && stepFor(config, m.path) ? (
              <button type="button" className="pf-score-item" onClick={() => go(m.path!)}>
                {m.message}
              </button>
            ) : (
              <span className="pf-score-item">{m.message}</span>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
