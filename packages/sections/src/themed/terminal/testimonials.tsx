import type { VariantProps } from '@portfolioforge/engine';
import type { TestimonialsContent } from '../../testimonials/schema';
import { Key, Output, wordsOf } from './tier2-kit';

/** `cat reviews/*.txt`: each quote as a mail reply, a `From:` header and `>` quoted lines. All open at once. */
export default function TerminalTestimonials({ content, ctx }: VariantProps<TestimonialsContent>) {
  return (
    <Output ctx={ctx} command="cat reviews/*.txt">
      <ul className="term2-list" aria-label={ctx.strings.section.whoSaidIt}>
        {content.items.map((item, index) => (
          <li key={index} data-pf-item={index} data-slot="panel" className="term-block">
            <figure>
              <figcaption className="term-dim">
                <Key>{wordsOf(ctx).t2From}</Key>{' '}
                {/* One isolated run, brackets included, so a latin name keeps its shape on a right-to-left page. */}
                <bdi>
                  {item.name}
                  {item.company ? (
                    <>
                      {' '}
                      <span aria-hidden>&lt;</span>
                      {item.company}
                      <span aria-hidden>&gt;</span>
                    </>
                  ) : null}
                </bdi>
              </figcaption>
              <blockquote className="term2-quote">
                {item.quote
                  .split(/\n+/)
                  .filter((line) => line.trim())
                  .map((line, i) => (
                    <p key={i} dir="auto">
                      {line}
                    </p>
                  ))}
              </blockquote>
            </figure>
          </li>
        ))}
      </ul>
    </Output>
  );
}
