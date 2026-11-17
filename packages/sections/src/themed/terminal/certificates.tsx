import type { VariantProps } from '@portfolioforge/engine';
import type { CertificatesContent } from '../../certificates/schema';
import { marks } from '../../hero/rich';
import { Out, Output, Step } from './tier2-kit';

/** Each certificate on the timeline: its name (the proof's link), the issuer and date dim beside it. No logos. */
export default function TerminalCertificates({ content, ctx }: VariantProps<CertificatesContent>) {
  const t = ctx.strings.section;
  return (
    <Output ctx={ctx}>
      <ol className="term-out term-log">
        {content.items.map((cert, index) => (
          <Step
            key={index}
            index={index}
            title={
              cert.link ? (
                <Out href={cert.link} label={<bdi>{marks(cert.name)}</bdi>} newTab={t.newTab} />
              ) : (
                <bdi>{marks(cert.name)}</bdi>
              )
            }
            when={
              <>
                <bdi>{cert.issuer}</bdi>
                {cert.date ? (
                  <>
                    {' · '}
                    <bdi>{cert.date}</bdi>
                  </>
                ) : null}
              </>
            }
          />
        ))}
      </ol>
    </Output>
  );
}
