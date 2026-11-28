# Deploy to GitHub Pages

GitHub Pages hosts your portfolio for free. You do not need a domain. The workflow in `.github/workflows/pages.yml` builds the site and puts it online each time you push to `main`.

## Steps

1. Put the repo on your own GitHub account. Fork it, or push your copy to a new repo. Before you push, press **Save to site** in the builder: it removes the pictures you tried but did not keep from `apps/site/public/uploads`, so they do not go into your repo.
2. On GitHub, open your repo. Go to **Settings**, then **Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. If you forked the repo, open the **Actions** tab and turn workflows on.
5. Push a change to `main`. Or open **Actions**, pick **Deploy to GitHub Pages** and click **Run workflow**.
6. Wait for the run to turn green. It takes a few minutes.

If Pages is not enabled, the run stays green: it prints a notice, builds nothing and deploys nothing. Enable Pages (step 3) and run it again.

Or use the builder: press **Export** (`pnpm dev:builder`). The folder it writes is a ready repo with no build step, and `DEPLOY.md` in it lists the steps.

The quickest way: in the builder's **Export** dialog, press **Publish to GitHub Pages**. It needs the [GitHub CLI](https://cli.github.com) and Git on your computer; run `gh auth login` once in a terminal. Type a repo name and press **Publish**: the builder sets your site address, builds the site, makes a public repo on your account, turns Pages on and pushes the site. It is online about a minute later. Press it again after a change to publish the change.

## Where your site is

The address is on the run's page, and in **Settings**, **Pages**.

- A repo with any name: `https://<user>.github.io/<repo>/`
- A repo named `<user>.github.io`: `https://<user>.github.io/`

Put that address in `site.url` in `apps/site/portfolio.config.json`, with the repo name and no slash at the end, for example `https://<user>.github.io/<repo>`. Share previews on social sites need it. Then push again.

## If the run fails

- The **validate** step failed: the config has a problem. Run `pnpm validate` on your computer. It lists each problem and its path.
- The **configure-pages** step failed: the **Source** in step 3 is not set to **GitHub Actions**.

## Your own domain (optional)

1. In **Settings**, **Pages**, type your domain under **Custom domain** and save.
2. Follow GitHub's steps for the DNS records at your domain provider.
3. Change `site.url` to your domain, for example `https://example.com`.
4. Run the workflow again. The site now builds for the root of your domain.

For a folder from **Export**: set the Web address in the builder to your domain, export again and push. Its workflow does not build, so the export must already be made for the domain. **Publish to GitHub Pages** builds only for the `github.io` address, so use it without a custom domain.

## How it works

A site at `https://<user>.github.io/<repo>/` lives under a sub-path, so every file address needs `/<repo>` in front. The workflow reads the sub-path from GitHub and passes it to the build as `PAGES_BASE_PATH`. It is empty for a `<user>.github.io` repo and for a custom domain.

To build for a sub-path yourself, set the variable to the repo name, for example `PAGES_BASE_PATH=my-repo pnpm build:site`. Without it, the site builds for the root, as before.

A site with `translations` has one page per language: the main language at the root, each other language in its own folder (`/<repo>/ar/` for example). Each page links to the others for search engines, and the sitemap lists every page. Nothing extra is needed to host them.

Search engines read `robots.txt` only at the root of a host. Under a sub-path the file is still written, but it has no effect; the sitemap still works when you submit its address yourself. Because crawlers do not read the `Sitemap` line in that file, submit `sitemap.xml` in Google Search Console (and Bing Webmaster Tools).

The build writes its own `404.html`. GitHub Pages shows it for any address that has no page.
