import { siteAddress, type PortfolioConfig } from '@portfolioforge/schema';
import type { ExportFile } from '../types';

/** The sub-path a site address lives under, as the build wants it: '' for the root, else '/name'. */
export function sitePath(url: string | undefined): string {
  if (!url) return '';
  let pathname: string;
  try {
    pathname = new URL(url).pathname;
  } catch {
    return '';
  }
  const name = pathname.replace(/^\/+|\/+$/g, '');
  return name ? `/${name}` : '';
}

// Deploys the files as they are: the folder is the built site, so there is no install and no build step.
// Only the site goes online: a copy in _site leaves out the notes, the marker and the repo's own files. Each
// action is pinned to the commit of its release tag (from each repo's tags on GitHub), so a moved tag cannot
// change what runs.
/** The export's own files and folders that are not part of the site: no host gets them. */
export const PAGES_EXCLUDE = [
  '_site',
  '.git',
  '.github',
  'DEPLOY.md',
  'README.md',
  '.portfolioforge-export',
  '.gitattributes',
  '.gitignore',
  'github-profile'
];
const PAGES_WORKFLOW = `name: Deploy to GitHub Pages

# DEPLOY.md says how to turn it on.
on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

# One deploy at a time; a running deploy is allowed to finish.
concurrency:
  group: pages
  cancel-in-progress: false

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: \${{ steps.deployment.outputs.page_url }}
    steps:
      - uses: actions/checkout@11d5960a326750d5838078e36cf38b85af677262 # v4.4.0
      - uses: actions/configure-pages@983d7736d9b0ae728b81ab479565c72886d7745b # v5.0.0
      # Only the site goes online: not DEPLOY.md, README.md, the export's marker or the repo's own files.
      - run: |
          mkdir _site
          tar -cf - ${PAGES_EXCLUDE.map((p) => `--exclude=./${p}`).join(' ')} . | tar -xf - -C _site
      - uses: actions/upload-pages-artifact@56afc609e74202658d3ffba0e8f6dda462b719fa # v3.0.1
        with:
          path: _site
      - id: deployment
        uses: actions/deploy-pages@d6db90164ac5ed86f2b6aed7e0febac5b3c0c03e # v4.0.5
`;

// github-profile/ is the "GitHub README" export: it goes in its own repo, not on this site.
const GITIGNORE = `github-profile/
node_modules/
.DS_Store
Thumbs.db
`;

function where(config: PortfolioConfig): string {
  const url = siteAddress(config.site.url);
  const sub = sitePath(url);
  if (!url)
    return 'This build has no site address, so it is made for the root of a host: a repo named `<user>.github.io`, or your own domain. To host it under a repo name, set the address in the builder (Site, Web address) and export again.';
  if (!sub)
    return `This build is made for \`${url}\`, the root of a host. On GitHub Pages that is a repo named \`<user>.github.io\`, or your own domain.`;
  return `This build is made for \`${url}\`. On GitHub Pages the repo must be named \`${sub.slice(1)}\`. With another name, change the address in the builder (Site, Web address) and export again.`;
}

function deploy(config: PortfolioConfig): string {
  return `# Put ${config.profile.name}'s portfolio online

This folder is the finished site: plain files, no build step. Each host below serves it as it is.

${where(config)}

## GitHub Pages (free)

1. Create an empty public repo on GitHub, then upload this folder: on the repo page, click **uploading an existing file** and drag in everything in this folder, \`.github\` too. Or push it with git. The web upload takes at most 100 files at a time: upload in parts, or use git. If \`.github\` does not upload, use **Add file**, **Create new file**, name it \`.github/workflows/pages.yml\` and paste that file in.
2. In the repo, go to **Settings**, then **Pages**. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Open the **Actions** tab. If it asks, turn workflows on. Pick **Deploy to GitHub Pages** and click **Run workflow**. After that, each push to \`main\` puts the site online again.
4. Wait for the run to turn green. The address is on the run's page, and in **Settings**, **Pages**.

The workflow is \`.github/workflows/pages.yml\`. It uploads the site files as they are, without ${PAGES_EXCLUDE.filter(
    (p) => p !== '_site'
  )
    .map((p) => `\`${p}\``)
    .join(', ')}. It leaves out only those: any other file you put in this folder goes online too.

- A repo with any name: \`https://<user>.github.io/<repo>/\`
- A repo named \`<user>.github.io\`: \`https://<user>.github.io/\`

If the **configure-pages** step fails, the **Source** in step 2 is not set to **GitHub Actions**.

To change the site later: edit it in the builder, press **Export** again into this same folder, then upload or push the changed files. An export replaces only the files it wrote, and never touches \`.git\`.

### Your own domain (optional)

1. In **Settings**, **Pages**, type your domain under **Custom domain** and save.
2. Follow GitHub's steps for the DNS records at your domain provider.
3. In the builder, set the site address to your domain, for example \`https://example.com\`, and export again.

## Vercel (free)

1. Put this folder in a GitHub repo, as in step 1 of GitHub Pages.
2. On vercel.com, click **Add New**, then **Project**, and import that repo.
3. Keep **Framework Preset** on **Other**, with no build command. Click **Deploy**.

Vercel serves the site at the root of \`<project>.vercel.app\`. A build made for a repo name (an address with a path) does not work there: set the site address in the builder to the Vercel address or your own domain, or leave it empty, and export again. Each push to \`main\` deploys again.

## Netlify

Sign in, open **Add new site**, **Deploy manually**, and drop this folder on the page.

## Cloudflare Pages

Open **Workers & Pages**, **Create**, **Pages**, **Upload assets**, and upload this folder.

## Any other host

Upload every file in this folder to the folder your host serves, keeping the folders as they are.

## Notes

- Vercel, Netlify, Cloudflare Pages and other hosts serve the whole folder: every file in it goes online, \`DEPLOY.md\`, \`README.md\`, \`.portfolioforge-export\` and \`github-profile/\` too. Move out any file you do not want online before you upload.
- Search engines read \`robots.txt\` only at the root of a host. Under a repo name it has no effect; the sitemap still works when you submit its address yourself.
- \`.portfolioforge-export\` lists the files the export wrote. Keep it: the next export into this folder needs it.
- \`.gitattributes\` tells git to keep every file as it is, so a clone on Windows does not change its line endings.
- \`github-profile/\`, if there, is your GitHub profile README. It goes in a repo named after your GitHub user, not here, so \`.gitignore\` leaves it out.
`;
}

function readme(config: PortfolioConfig): string {
  const url = siteAddress(config.site.url);
  return `# ${config.profile.name}

${config.site.description}
${url ? `\n${url}\n` : ''}
Made with PortfolioForge. \`DEPLOY.md\` says how to put it online.
`;
}

/**
 * The text files the export adds beside the built site (`apps/site/out`): `DEPLOY.md` first, then the files
 * hosts read (for example `.nojekyll`). No network, no build: the same config always gives the same files.
 */
export function siteExtras(config: PortfolioConfig): ExportFile[] {
  return [
    { path: 'DEPLOY.md', content: deploy(config) },
    { path: 'README.md', content: readme(config) },
    { path: '.gitignore', content: GITIGNORE },
    // Git for Windows turns LF into CRLF on clone by default; then the next export takes the files for the person's own.
    { path: '.gitattributes', content: '* -text\n' },
    // GitHub Pages from a branch runs Jekyll, which drops folders that start with `_`, such as `_next`.
    // Not empty: some uploaders skip an empty file.
    { path: '.nojekyll', content: 'Tells GitHub Pages to serve these files as they are.\n' },
    { path: '.github/workflows/pages.yml', content: PAGES_WORKFLOW }
  ];
}
