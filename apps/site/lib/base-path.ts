/** The sub-path the site is served under, as Next wants it: '' for the root, else '/name' with no slash at the end. */
export const toBasePath = (value = '') => {
  const name = value.replace(/^\/+|\/+$/g, '');
  return name ? `/${name}` : '';
};

/** Set at build time, for a site under a sub-path such as https://<user>.github.io/<repo>/ (docs/deploy-github-pages.md). */
export const basePath = toBasePath(process.env.PAGES_BASE_PATH);
