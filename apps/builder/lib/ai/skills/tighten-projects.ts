import { z } from 'zod';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { registry } from '@portfolioforge/sections';
import { updateSection } from '../../history';
import { fence, RULES } from '../types';
import { proposeValue } from '../propose';
import { guardFacts, type Skill } from './types';

type Project = { id: string; title: string; role: string; skills: string[]; description?: string };

/** Each project by `<section id>/<project id>`, as it is sent. */
const projectsOf = (config: PortfolioConfig) =>
  config.sections
    .filter((s) => s.kind === 'projects' && s.enabled)
    .flatMap((s) => {
      const parsed = registry.projects!.schema.safeParse(s.content);
      if (!parsed.success) return [];
      return (parsed.data as { items: Project[] }).items.map((p) => ({ key: `${s.id}/${p.id}`, section: s.id, p }));
    });

const Reply = z.strictObject({
  items: z.array(z.strictObject({ key: z.string().max(110), description: z.string().min(1).max(400) })).max(80)
});

/** Makes each shown project's description short and clear, from its own title, role, skills and description. */
export const tightenProjects: Skill = {
  id: 'tighten-projects',
  label: 'Tighten my project descriptions',
  scope: 'section',
  needsAi: true,
  sends: 'your project titles, roles, skills and descriptions',
  run: async (config, ask, signal) => {
    const list = projectsOf(config);
    if (!list.length) throw new Error('There is no shown projects section to work on.');
    const sent = list.map(({ key, p }) => ({
      key,
      title: p.title,
      role: p.role,
      skills: p.skills,
      description: p.description ?? ''
    }));
    const r = await proposeValue({
      config,
      schema: Reply,
      system: `You tighten the project descriptions on a person's portfolio page.
For each project, write one or two short sentences: what it is and what the person did. Use only its title, role, skills and description.
When a project gives too little to say that without inventing, leave it out of the reply. Return each project by its "key".
${RULES}`,
      user: `Projects:\n${fence('content', JSON.stringify(sent))}`,
      apply: (c, value) => {
        const known = new Map(list.map((x) => [x.key, x]));
        let next = c;
        for (const { key, description } of value.items) {
          const at = known.get(key);
          if (!at) throw new Error(`The AI reply does not fit: items: unknown project "${key}"`);
          const { title, role, skills, description: was = '' } = at.p;
          guardFacts(`Project "${title}" description`, [title, role, ...skills, was].join('\n'), description);
          const section = next.sections.find((s) => s.id === at.section)!;
          const content = section.content as { items: { id: string }[] };
          next = updateSection(next, at.section, {
            content: { ...content, items: content.items.map((p) => (p.id === at.p.id ? { ...p, description } : p)) }
          });
        }
        return next;
      },
      ask,
      signal
    });
    if (!r.ok) throw new Error(r.message);
    return r.proposal.proposed;
  }
};
