import { AwardIcon } from 'lucide-react';
import { Picture, type VariantProps } from '@portfolioforge/engine';
import type { CertificatesContent } from '../../certificates/schema';
import { Board, away, tones } from './tier2-board';

/** The year in a free-text date such as "May 2025", or 0. */
const yearOf = (date: string) => Number(/\b(\d{4})\b/.exec(date)?.[1] ?? 0);

/** Small badge tiles: logo, name, issuer and date. The three latest are coloured stickers, set at a slant. */
export default function StudioCertificates({ content, ctx, tokens }: VariantProps<CertificatesContent>) {
  const tone = tones(tokens);
  // The latest three by year; the list order breaks a tie.
  const latest = new Set(
    content.items
      .map((cert, i) => ({ i, year: yearOf(cert.date) }))
      .sort((a, b) => b.year - a.year || a.i - b.i)
      .slice(0, 3)
      .map((c) => c.i)
  );
  return (
    <Board ctx={ctx} kind="certificates" count={content.items.length}>
      <ul className="sb-items" role="list">
        {content.items.map((cert, i) => (
          <li
            key={i}
            data-pf-item={i}
            data-tile="s"
            className="sb-badge"
            data-tone={latest.has(i) ? tone(i) : undefined}
            data-tilt={latest.has(i) ? (i % 2 ? 'b' : 'a') : undefined}
          >
            <span className="sb-badge-logo" aria-hidden>
              {cert.logo ? (
                <Picture image={cert.logo} assets={ctx.assets} basePath={ctx.basePath} fallbackAlt="" />
              ) : (
                <AwardIcon />
              )}
            </span>
            <div className="sb-badge-text">
              <h3 className="st-title">
                {cert.link ? (
                  <a href={cert.link} className="st-cover-link" {...away(cert.link)}>
                    <bdi>{cert.name}</bdi>
                    {cert.link.startsWith('https://') ? (
                      <span className="sr-only">{ctx.strings.section.newTab}</span>
                    ) : null}
                  </a>
                ) : (
                  <bdi>{cert.name}</bdi>
                )}
              </h3>
              <p>
                <bdi>{cert.issuer}</bdi>
                {cert.date ? (
                  <>
                    {' · '}
                    <span className="sb-tabular">{cert.date}</span>
                  </>
                ) : null}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </Board>
  );
}
