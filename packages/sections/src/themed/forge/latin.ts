/** True for text in latin letters only (with digits, spaces and punctuation): the pixel face and capitals fit it. */
export const latin = (text: string) => /^[\p{Script=Latin}\p{N}\p{P}\p{Zs}]*$/u.test(text);

/**
 * How often each skill is used: the experience positions and projects on the page whose `skills` name it, without
 * case. A skill no one names is 0.
 */
export function skillUses(sections: readonly { kind: string; content: unknown }[]): Map<string, number> {
  const uses = new Map<string, number>();
  const count = (skills: readonly string[] = []) => {
    for (const name of new Set(skills.map((s) => s.toLowerCase()))) uses.set(name, (uses.get(name) ?? 0) + 1);
  };
  for (const { kind, content } of sections) {
    const items = (content as { items?: { skills?: string[]; positions?: { skills?: string[] }[] }[] }).items ?? [];
    if (kind === 'experience') for (const item of items) for (const p of item.positions ?? []) count(p.skills);
    if (kind === 'projects') for (const item of items) count(item.skills);
  }
  return uses;
}
