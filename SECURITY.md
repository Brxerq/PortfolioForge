# Security

## Supported versions

Only the latest release gets security fixes.

## Report a vulnerability

Do not open a public issue for a security problem.

Use GitHub's private vulnerability reporting: open the repository's **Security** tab and choose **Report a vulnerability**. Include the steps to reproduce the problem and the version you used.

We aim to reply within 7 days.

## Scope

PortfolioForge runs on your own machine and makes a static site. Problems we care about most:

- Script injection through user content, rich text, SVG uploads or links.
- Generated sites that load third-party resources or leak data.
- Image uploads that keep private metadata (for example GPS location).
