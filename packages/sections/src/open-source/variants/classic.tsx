import { FaGithub } from 'react-icons/fa';
import type { VariantProps } from '@portfolioforge/engine';
import { marks } from '../../hero/rich';
import { LinkRow, Panel, PanelHeading } from '@portfolioforge/themes/classic';
import type { OpenSourceContent } from '../schema';

/** "owner/name" from a repository link. A link that is not a web address shows as it is. */
const repoPath = (href: string) => (URL.canParse(href) ? new URL(href).pathname.replace(/^\/|\/$/g, '') : '') || href;

export default function Classic({ content, ctx }: VariantProps<OpenSourceContent>) {
  return (
    <Panel>
      <PanelHeading
        id={ctx.headingId.replace(/-title$/, '')}
        title={ctx.title ?? 'Open source'}
        sup={content.items.length}
      />

      <ul>
        {content.items.map((repo, index) => (
          <li key={repo.href} data-pf-item={index} className="border-b border-line last:border-b-0">
            <LinkRow
              icon={<FaGithub />}
              title={repo.name}
              label={repo.name}
              meta={repoPath(repo.href)}
              href={repo.href}
              description={marks(repo.description)}
              tags={[repo.language]}
              page={repo.page}
              t={ctx.strings.section}
            />
          </li>
        ))}
      </ul>
    </Panel>
  );
}
