'use client';
import type { Issue, PortfolioConfig } from '@portfolioforge/schema';
import { fill, useT } from '../lib/i18n';
import { problemsOf } from '../lib/problems';

/** At most this many in the notice: the first ones are what to fix next, and the bar stays short. */
const SHOWN = 5;

/** Why the draft is not saved: each problem, and a press on one opens its field. Nothing while there is none. */
export function Problems({
  config,
  issues,
  go
}: {
  config: PortfolioConfig;
  issues: Issue[];
  go: (path: string) => void;
}) {
  const t = useT();
  if (!issues.length) return null;
  const all = problemsOf(config, issues, t);
  const rest = all.length - SHOWN;
  return (
    <div className="pf-problems">
      <ul aria-label={t.states.problems}>
        {all.slice(0, SHOWN).map((p) => (
          <li key={p.path}>
            {p.opens ? (
              <button type="button" className="pf-link-button" onClick={() => go(p.path)}>
                {p.where}
              </button>
            ) : (
              <span>{p.where}</span>
            )}
            : {p.message}
          </li>
        ))}
      </ul>
      {rest > 0 && <p>{fill(t.states.more, { n: rest })}</p>}
    </div>
  );
}
