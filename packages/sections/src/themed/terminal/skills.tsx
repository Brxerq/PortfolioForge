import type { VariantProps } from '@portfolioforge/engine';
import type { SkillsContent } from '../../skills/schema';
import { fill } from '../../fill';
import { flag, Head, Screen, wordsOf } from './kit';

/**
 * `$ skills --help`: a usage line, then one options block per group (`Frontend options:`), each skill a `--flag`
 * with its own name beside it. Two columns of blocks on a wide screen.
 */
export default function TerminalSkills({ content, ctx }: VariantProps<SkillsContent>) {
  const groups = new Map<string, SkillsContent['items']>();
  for (const item of content.items) groups.set(item.group, [...(groups.get(item.group) ?? []), item]);
  const w = wordsOf(ctx);
  const id = ctx.headingId.replace(/-title$/, '');
  return (
    <Screen>
      <Head ctx={ctx} cmd="skills" args="--help" />
      <p className="term-dim">
        {w.usage}:{' '}
        <bdi dir="ltr" aria-hidden>
          skills [options]
        </bdi>
      </p>
      <div className="term-out term-help">
        {[...groups].map(([group, items], g) => (
          <div key={group} data-pf-item={content.items.findIndex((item) => item.group === group)} className="term-opts">
            <h3 id={`${id}-g${g}`} className="term-key">
              {fill(w.options, { group })}:
            </h3>
            <ul aria-labelledby={`${id}-g${g}`}>
              {items.map((item) => (
                <li key={item.name} className="term-opt">
                  <bdi dir="ltr" data-slot="tag" aria-hidden>
                    {flag(item.name)}
                  </bdi>
                  <span>
                    <bdi>{item.name}</bdi>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Screen>
  );
}
