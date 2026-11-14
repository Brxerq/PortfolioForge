import type { VariantProps } from '@portfolioforge/engine';
import type { CertificatesContent } from '../../certificates/schema';
import { fill } from '../../fill';
import { external, Key, Output } from './tier2-kit';

/** `gpg --list-keys certs`: each certificate as a key: `pub issuer date`, then `uid name`, and `[verify]`. No logos. */
export default function TerminalCertificates({ content, ctx }: VariantProps<CertificatesContent>) {
  const t = ctx.strings.section;
  return (
    <Output ctx={ctx} kind="certificates" command="gpg --list-keys certs">
      <ul className="term2-list">
        {content.items.map((cert, index) => (
          <li key={index} data-pf-item={index} className="term2-item term2-key-block">
            <Key hidden>pub</Key>
            <p>
              {cert.issuer}
              {cert.date ? (
                <>
                  {'  '}
                  <bdi dir="ltr" className="term2-dim">
                    [{cert.date}]
                  </bdi>
                </>
              ) : null}
            </p>
            <Key hidden>uid</Key>
            <h3 className="term2-name">
              {cert.name}
              {cert.link ? (
                <>
                  {' '}
                  <a
                    href={cert.link}
                    className="pf-btn term2-btn"
                    aria-label={fill(t.openPageOf, { title: cert.name })}
                    {...external(cert.link)}
                  >
                    <bdi dir="ltr">[verify]</bdi>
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
