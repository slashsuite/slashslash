# Security

## Reporting a vulnerability

Report it privately, not in a public issue: use GitHub's private vulnerability reporting,
**Security > Report a vulnerability** on the repository (https://github.com/slashsuite/slashslash/security/advisories/new).
If you cannot use GitHub, email hello@hack-cove.com. Only the maintainers can read the report. Say
what you found, the commit or the page, and the steps to reproduce it; a proof of concept helps.

This is a one-maintainer project, so these are targets, not guarantees: an acknowledgement within 5
working days, and a fix or a plan within 30 days for anything in scope. We will credit you in the
advisory unless you ask us not to. Please give us that time before you disclose, and do not test
against someone else's deployment or data.

## What is in scope

- The site at https://slashslash.build and the code in `apps/site` that builds it.
- The self-host image (`self-host/`, published as `ghcr.io/slashsuite/slashslash`), its Helm chart and
  the Proxmox install script.
- The GitHub workflows in `.github/workflows`.

Out of scope: a vulnerability in PixelSlash, ToggleSlash or another product itself (report it on that
product's repository), a self-hosted instance you configured weakly, a vulnerability in a dependency
that does not affect this repository (report it upstream), and findings that need a stolen token or a
machine you already control.

## The threat model, short

The code is public, so assume an attacker has read it. Nothing here depends on the code being
secret.

- The site is static HTML: no database, accounts, forms or cookies.
- Every secret is read from the environment or a GitHub secret, never from the tree.
- A pull request runs `ci.yml`, `visual.yml` and `self-host.yml`. A fork's pull request gets a read-only
  token and no secrets, so the visual check skips its upload. `self-host.yml` holds `packages: write`
  but pushes an image only from `main` or a release tag. The Cloudflare token lives in the `production` environment and only the deploy job
  on `main` can read it. `scripts/check-workflows.ts` refuses a trigger a fork could drive with more
  than a read-only token, and a self-hosted runner.
- The self-host image runs as UID 1654, never root, and keeps everything on one volume at `/data`.
