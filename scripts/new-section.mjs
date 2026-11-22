// `pnpm new:section <kind>`: adds a section kind. It writes packages/sections/src/<kind>/ (schema, index, a
// Classic variant), adds the registry line, adds the kind to SECTION_KINDS, raises SCHEMA_VERSION by one (older
// files still load: see `migrate` in packages/schema/src/parse.ts), raises the version in
// apps/site/portfolio.config.json and then runs `pnpm gen:schema`.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

/** @param {string} root @param {string} file */
const read = (root, file) => readFileSync(join(root, file), 'utf8').replace(/\r\n/g, '\n');
/** @param {string} root @param {string} file @param {string} text */
const write = (root, file, text) => {
  mkdirSync(dirname(join(root, file)), { recursive: true });
  writeFileSync(join(root, file), text);
};
/**
 * Replaces exactly one match, or stops: a silent miss would leave the kind half added.
 * @param {string} text @param {RegExp} pattern @param {string} replacement @param {string} file
 */
const replaceOnce = (text, pattern, replacement, file) => {
  if (!pattern.test(text)) throw new Error(`Could not find the place to edit in ${file}`);
  return text.replace(pattern, replacement);
};

/** @param {string} kind */
const camel = (kind) => kind.replace(/-([a-z0-9])/g, (_, /** @type {string} */ c) => c.toUpperCase());
/** @param {string} kind */
const label = (kind) => kind.charAt(0).toUpperCase() + kind.slice(1).replace(/-/g, ' ');

/** @param {string} name @param {string} kind */
const schemaFile = (name, kind) => `import { z } from 'zod';

// Content of the ${kind} section. Change the fields to what it needs: the builder form follows this schema.
// Text only: no HTML. Links use Href from @portfolioforge/schema, pictures use ImageRef.
export const ${name}Schema = z.strictObject({
  items: z
    .array(
      z.strictObject({
        title: z.string().min(1).max(80),
        text: z.string().min(1).max(400)
      })
    )
    .max(12)
});

export type ${cap(name)}Content = z.infer<typeof ${name}Schema>;

export const ${name}Defaults: ${cap(name)}Content = {
  items: [
    { title: 'First item', text: 'One short line about it.' },
    { title: 'Second item', text: 'Another short line.' }
  ]
};
`;

/** @param {string} name @param {string} kind */
const indexFile = (name, kind) => `import { defineSection } from '@portfolioforge/engine';
import { ${name}Defaults, ${name}Schema } from './schema';
import Classic from './variants/classic';

export const ${name} = defineSection({
  kind: '${kind}',
  label: '${label(kind)}',
  schema: ${name}Schema,
  defaults: ${name}Defaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
`;

/** @param {string} name @param {string} kind */
const variantFile = (name, kind) => `import type { VariantProps } from '@portfolioforge/engine';
import { Panel, PanelHeading } from '@portfolioforge/themes/classic';
import type { ${cap(name)}Content } from '../schema';

// CSS tokens only (see docs/tokens.md): no raw colours, no px font sizes.
export default function Classic({ content, ctx }: VariantProps<${cap(name)}Content>) {
  return (
    <Panel>
      <PanelHeading id={ctx.headingId.replace(/-title$/, '')} title={ctx.title ?? '${label(kind)}'} />
      <ul>
        {content.items.map((item, index) => (
          <li key={index} className="space-y-1 border-b border-line p-4 last:border-b-0">
            <h3 className="leading-snug font-medium text-balance">{item.title}</h3>
            <p className="text-sm text-pretty text-muted-foreground">{item.text}</p>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
`;

/** @param {string} name */
function cap(name) {
  return name.charAt(0).toUpperCase() + name.slice(1);
}

/**
 * Adds the kind under `root`. Returns the files it wrote or changed. Throws before writing if the kind is bad.
 * @param {string} root @param {string | undefined} kind @returns {string[]}
 */
export function newSection(root, kind) {
  if (!kind || !/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(kind))
    throw new Error('Give a kind in lowercase letters, numbers and dashes, like "case-studies".');
  const name = camel(kind);
  try {
    new Function(`const ${name} = 1;`);
  } catch {
    throw new Error(`"${kind}" cannot be used: it is a JavaScript word. Pick another name.`);
  }
  const files = {
    config: 'packages/schema/src/config.ts',
    parse: 'packages/schema/src/parse.ts',
    registry: 'packages/sections/src/index.ts',
    site: 'apps/site/portfolio.config.json'
  };
  const folder = `packages/sections/src/${kind}`;
  let config = read(root, files.config);
  const kinds = config.match(/export const SECTION_KINDS = \[([\s\S]*?)\] as const;/);
  if (!kinds) throw new Error(`Could not find SECTION_KINDS in ${files.config}`);
  if (kinds[1]?.includes(`'${kind}'`) || existsSync(join(root, folder)))
    throw new Error(`The section kind "${kind}" already exists.`);
  const version = Number(config.match(/export const SCHEMA_VERSION = (\d+);/)?.[1]);
  if (!version) throw new Error(`Could not find SCHEMA_VERSION in ${files.config}`);
  const next = version + 1;

  // Read and change everything first, then write, so a failed edit leaves no half-added kind.
  config = replaceOnce(
    config,
    /export const SCHEMA_VERSION = \d+;/,
    `export const SCHEMA_VERSION = ${next};`,
    files.config
  );
  config = replaceOnce(
    config,
    /(export const SECTION_KINDS = \[[\s\S]*?'[a-z0-9-]+')\n\] as const;/,
    `$1,\n  // Added in schema version ${next}.\n  '${kind}'\n] as const;`,
    files.config
  );
  const parse = replaceOnce(
    read(root, files.parse),
    /( *)\/\/ \(`pnpm new:section` adds a line here for each kind it adds\.\)/,
    `$1// v${next} only adds the ${kind} section kind.\n$&`,
    files.parse
  );
  let registry = read(root, files.registry);
  registry = replaceOnce(
    registry,
    /((?:import \{ \w+ \} from '\.\/[a-z0-9-]+';\n)+)/,
    `$1import { ${name} } from './${kind}';\n`,
    files.registry
  );
  const entry = kind === name ? name : `'${kind}': ${name}`;
  registry = replaceOnce(
    registry,
    /(export const registry: SectionRegistry = \{[\s\S]*?[^,\s])(,?)\n\};/,
    `$1,\n  ${entry}\n};`,
    files.registry
  );
  const site = replaceOnce(
    read(root, files.site),
    new RegExp(`"schemaVersion": ${version},`),
    `"schemaVersion": ${next},`,
    files.site
  );

  write(root, `${folder}/schema.ts`, schemaFile(name, kind));
  write(root, `${folder}/index.ts`, indexFile(name, kind));
  write(root, `${folder}/variants/classic.tsx`, variantFile(name, kind));
  write(root, files.config, config);
  write(root, files.parse, parse);
  write(root, files.registry, registry);
  write(root, files.site, site);
  return [`${folder}/schema.ts`, `${folder}/index.ts`, `${folder}/variants/classic.tsx`, ...Object.values(files)];
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  try {
    const changed = newSection(root, process.argv[2]);
    console.log(`Added the section kind. Files:\n${changed.map((f) => `  ${f}`).join('\n')}`);
  } catch (error) {
    console.error(/** @type {Error} */ (error).message);
    process.exit(1);
  }
  // A shell on Windows only: pnpm is pnpm.cmd there, and Node refuses to spawn a .cmd without one (EINVAL).
  // The arguments are fixed, so nothing reaches the shell from outside.
  const gen = spawnSync('pnpm', ['gen:schema'], { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' });
  if (gen.status !== 0) process.exit(gen.status ?? 1);
  console.log('Next: change the schema and the variant to fit the section, then run the checks in AGENTS.md.');
}
