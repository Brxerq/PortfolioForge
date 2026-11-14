// `pnpm new:theme <id>`: starts a theme. It writes packages/themes/src/<id>/theme.ts (one palette, one font pair,
// no own page shell) and adds it to `themes` in packages/themes/src/index.ts. It copies Paper's empty slots (words,
// exempt list, Tier 2 files, CSS entry and section layout map) for the id; add their lines to THEME_WORDS and
// packages/sections/src/themed/index.ts yourself. The id must already be in
// THEME_IDS (packages/schema/src/config.ts); a new id there is a schema change.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

/** @param {string} root @param {string} file */
const read = (root, file) => readFileSync(join(root, file), 'utf8').replace(/\r\n/g, '\n');

// Classic's own colours, so the new theme passes the contrast test (themes.test.ts) before you change them.
const COLOURS = `    light: {
      bg: '#fcfcfe',
      surface: '#ffffff',
      'surface-2': '#f0f3fa',
      fg: '#0f1428',
      'fg-muted': '#586178',
      border: '#dde2ee',
      accent: '#2e5ce6',
      'accent-fg': '#ffffff',
      link: '#2147c2',
      focus: '#2e5ce6',
      danger: '#c4302b',
      success: '#1f7a4a',
      hatch: 'color-mix(in oklab, #2e5ce6 13%, transparent)',
      'heat-0': '#eef1f8',
      'heat-1': '#c9d8ff',
      'heat-2': '#93aefc',
      'heat-3': '#456fea',
      'heat-4': '#1b3896'
    },
    dark: {
      bg: '#070a14',
      surface: '#0f1424',
      'surface-2': '#151b2c',
      fg: '#eef1f8',
      'fg-muted': '#9aa3b8',
      border: '#1d2438',
      accent: '#5b84f7',
      'accent-fg': '#070a14',
      link: '#8eabff',
      focus: '#8eabff',
      danger: '#ff7a70',
      success: '#5fd39a',
      hatch: 'color-mix(in oklab, #5b84f7 14%, transparent)',
      'heat-0': '#121828',
      'heat-1': '#17244f',
      'heat-2': '#2444a8',
      'heat-3': '#5b84f7',
      'heat-4': '#c3d4ff'
    }`;

/** @param {string} id */
const themeFile = (id) => {
  const label = id.charAt(0).toUpperCase() + id.slice(1);
  return `import { StripeSeparator } from '../classic/separator';
import { ClassicShell } from '../classic/shell';
import type { Theme } from '../types';

// The ${label} theme. It starts with Classic's colours, page shell and divider, so its page draws at once.
// Then give it its own palettes, font pairs, \`css\` and \`Shell\` (see types.ts and terminal/ for an example).
export const ${id}: Theme = {
  id: '${id}',
  label: '${label}',
  palettes: [
    {
      id: 'default',
      label: 'Default',
${COLOURS.replace(/^/gm, '  ')}
    }
  ],
  fonts: [{ id: 'default', label: 'Inter' }],
  defaults: { look: {}, decor: {}, chrome: {} },
  Shell: ClassicShell,
  Divider: StripeSeparator
};
`;
};

// Paper's empty slots, copied with its id and name replaced.
const SLOTS = [
  'packages/themes/src/paper/strings.ts',
  'packages/themes/src/paper/strings-tier2.ts',
  'packages/themes/src/paper/exempt.ts',
  'packages/themes/src/paper/tier2.css',
  'packages/themes/src/paper/paper.css',
  'packages/sections/src/themed/paper/index.ts',
  'packages/sections/src/themed/paper/tier2.ts'
];

/**
 * Adds the theme under \`root\`. Returns the files it wrote or changed. Throws before writing if the id is bad.
 * @param {string} root @param {string | undefined} id @returns {string[]}
 */
export function newTheme(root, id) {
  const config = read(root, 'packages/schema/src/config.ts');
  const ids = [...(config.match(/export const THEME_IDS = \[([^\]]*)\]/)?.[1] ?? '').matchAll(/'([a-z]+)'/g)].map(
    (m) => m[1]
  );
  if (!id || !ids.includes(id))
    throw new Error(`Use one of the theme ids in THEME_IDS: ${ids.join(', ')}. A new id is a schema change.`);
  const indexPath = 'packages/themes/src/index.ts';
  const index = read(root, indexPath);
  const list = index.match(/export const themes: Partial<Record<ThemeId, Theme>> = \{ ([^}]*) \};/);
  if (!list) throw new Error(`Could not find the themes list in ${indexPath}`);
  const folder = `packages/themes/src/${id}`;
  if (list[1]?.split(/,\s*/).includes(id) || existsSync(join(root, folder)))
    throw new Error(`The theme "${id}" already exists.`);
  const imports = index.match(/(import \{ \w+ \} from '\.\/\w+\/theme';\n)+/);
  if (!imports) throw new Error(`Could not find the theme imports in ${indexPath}`);
  const next = index
    .replace(imports[0], `${imports[0]}import { ${id} } from './${id}/theme';\n`)
    .replace(list[0], list[0].replace(` ${list[1]} `, ` ${list[1]}, ${id} `));
  const label = id.charAt(0).toUpperCase() + id.slice(1);
  const slots = SLOTS.map(
    (from) =>
      /** @type {[string, string]} */ ([
        from.replace(/paper/g, id),
        read(root, from).replace(/paper/g, id).replace(/Paper/g, label)
      ])
  );
  mkdirSync(join(root, folder), { recursive: true });
  mkdirSync(join(root, `packages/sections/src/themed/${id}`), { recursive: true });
  writeFileSync(join(root, folder, 'theme.ts'), themeFile(id));
  for (const [file, text] of slots) writeFileSync(join(root, file), text);
  writeFileSync(join(root, indexPath), next);
  return [`${folder}/theme.ts`, ...slots.map(([file]) => file), indexPath];
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  try {
    const changed = newTheme(root, process.argv[2]);
    console.log(`Added the theme. Files:\n${changed.map((f) => `  ${f}`).join('\n')}`);
    console.log('Next: change its colours, then run the checks in AGENTS.md.');
  } catch (error) {
    console.error(/** @type {Error} */ (error).message);
    process.exit(1);
  }
}
