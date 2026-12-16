# Contributing to slashslash

Thanks for helping. This page is the short version of [`AGENTS.md`](AGENTS.md), the full operating
agreement for people and coding agents working here. Read it before a large change, and
[`GLOSSARY.md`](GLOSSARY.md) for the words the site and the code use.

By taking part you agree to the [Code of Conduct](CODE_OF_CONDUCT.md). A security problem goes to
[`SECURITY.md`](SECURITY.md), not to a public issue. Your code contribution is licensed under the
repository's MIT licence (see [`LICENSE`](LICENSE)); the copy, images, logos and product names are not
(see [`NOTICE`](NOTICE)). There is no CLA.

## Start with an issue

For a bug, open an issue with the page, the browser and the steps. For anything bigger than a fix,
open an issue first so we can agree on it before you build it. The words on the site are agreed
before they are built: a change to the copy starts as an issue, not a pull request.

## The gate

A change is ready when all of these pass from a fresh checkout (CI runs the same):

```bash
bun install --frozen-lockfile
bun run typecheck       # astro check and tsc, strict, on every project
bun run lint            # oxlint (type-aware, warnings fail), check-slop, check-dashes, knip
bun run format:check    # oxfmt; `bun run format` fixes it
bun run test            # Vitest on the built site, bun test on the scripts
bun run build
bunx moon run site:e2e  # Playwright: every page on a Chromium desktop and a Chromium phone
```

Dependency advisories appear as failures in the separate `audit.yml` workflow. It runs daily and
on demand on `main`. Run `bun run audit` locally to check advisories without blocking a pull request.

The first e2e run on a machine needs the browser:
`(cd apps/site && bunx playwright install chromium-headless-shell)`.

Lint rules are errors: fix the code, do not disable a rule.

## Pull requests

- Branch from `main`, keep the change small, and rebase on `origin/main` before you push.
- Write the commit subject as a [Conventional Commit](https://www.conventionalcommits.org/)
  (`feat(site): ...`, `fix(self-host): ...`; `docs`, `chore`, `refactor`, `test`, `perf`,
  `build`, `ci`, `style`, `revert`). The scope is the area (`site`, `self-host`, `scripts`,
  `repo`, `ci`) and the issue goes at the end: `fix(site): keep the menu open on rotate (#12)`. The
  squash keeps your subject.
- Stage files by name. Never commit straight to `main`.
- No em dash or en dash anywhere: `bun run lint` fails on one.
- No AI attribution trailers are required or expected.
