import type { VariantProps } from '@portfolioforge/engine';
import type { TestimonialsContent } from '../../testimonials/schema';
import { marks } from '../../hero/rich';
import { Output } from './tier2-kit';

/** Each quote as plain text, the person and their company dim under it. All open at once. */
export default function TerminalTestimonials({ content, ctx }: VariantProps<TestimonialsContent>) {
  return (
    <Output ctx={ctx}>
      <ul className="term-out term2-quotes" aria-label={ctx.strings.section.whoSaidIt}>
        {content.items.map((item, index) => (
          <li key={index} data-pf-item={index} data-slot="panel" className="term-block">
            <figure>
              <blockquote className="term2-quote">
                {item.quote
                  .split(/\n+/)
                  .filter((line) => line.trim())
                  .map((line, i) => (
                    <p key={i} dir="auto">
                      {marks(line)}
                    </p>
                  ))}
              </blockquote>
              <figcaption className="term-dim">
                <span aria-hidden>— </span>
                {/* Name and company as one isolated run, so the comma stays between them on a right to left page. */}
                <bdi>
                  {item.name}
                  {item.company ? `, ${item.company}` : null}
                </bdi>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </Output>
  );
}
