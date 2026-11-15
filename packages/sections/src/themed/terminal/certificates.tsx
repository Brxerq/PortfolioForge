import type { VariantProps } from '@portfolioforge/engine';
import type { CertificatesContent } from '../../certificates/schema';
import { fill } from '../../fill';
import { external, Key, Output, wordsOf } from './tier2-kit';

/** `gpg --list-keys certs`: each certificate as a key: `pub issuer date`, then `uid name`, and `[verify]`. No logos. */
export default function TerminalCertificates({ content, ctx }: VariantProps<CertificatesContent>) {
  const t = ctx.strings.section;
  const w = wordsOf(ctx);
  return (
    <Output ctx={ctx} command="gpg --list-keys certs">
      <ul className="term2-list">
        {content.items.map((cert, index) => (
          <li key={index} data-pf-item={index} data-slot="panel" className="term-block term2-key-block">
            <Key hidden>{w.t2Issuer}</Key>
            <p>
              <bdi>{cert.issuer}</bdi>
              {cert.date ? (
                <>
                  {'  '}
                  <bdi dir="ltr" className="term-dim">
                    [{cert.date}]
                  </bdi>
                </>
              ) : null}
            </p>
            <Key hidden>{w.t2Holder}</Key>
            <h3 className="term2-name">
              <bdi>{cert.name}</bdi>
              {cert.link ? (
                <>
                  {' '}
                  <a
                    href={cert.link}
                    className="pf-btn"
                    aria-label={fill(t.openPageOf, { title: cert.name })}
                    {...external(cert.link)}
                  >
                    {w.t2Verify}
                  </a>
                </>
              ) : null}
            </h3>
          </li>
        ))}
      </ul>
    </Output>
  );
}
