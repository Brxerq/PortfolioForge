import type { ShellStrings } from './shell-strings';

// The one place that names PortfolioForge's repo (check-demo-data allows this line only).
export const REPO_URL = 'https://github.com/Brxerq/PortfolioForge';

/**
 * The small "Built with PortfolioForge" link after the footer's © line (site.credit, on unless false). It takes the
 * © line's size and colour; the underline keeps it a link without colour alone.
 */
export function Credit({ strings }: { strings: Pick<ShellStrings, 'builtWith'> }) {
  const [before = '', after = ''] = strings.builtWith.split('{name}');
  return (
    <>
      <span aria-hidden> · </span>
      <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="pf-credit" style={{ color: 'inherit' }}>
        {before}
        <bdi>PortfolioForge</bdi>
        {after}
      </a>
    </>
  );
}
