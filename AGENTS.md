# slashslash: repo conventions

This file is the operating agreement for contributors and coding agents working here: the gate, the
landing rule and the invariants. Keep it accurate. `README.md` explains how the site is built.

## The gate

A moon workspace (moon 2.6.5, pinned in the root `package.json`) on Bun workspaces.
`.moon/workspace.yml` lists the projects, `.moon/tasks/all.yml` holds the root files every task
depends on, and each project has a `moon.yml`.

| Project | Path | What it is |
| --- | --- | --- |
| `site` | `apps/site` | slashslash.build: Astro, built to static HTML |
| `scripts` | `scripts` | the repo checks (check-slop, font-size, personas, check-dashes, check-workflows) |
| `self-host` | `self-host` | the one self-host image, its Helm chart and the Proxmox install script |

The `gate` job in `.github/workflows/ci.yml` runs these on GitHub-hosted runners (`ubuntu-latest`),
and a change is green when all of them pass **from the worktree**:

```bash
bun scripts/check-workflows.ts .github/workflows/*.yml   # no trigger a fork can abuse, no self-hosted runner
bun install --frozen-lockfile     # a fresh worktree has no node_modules
MOON_BASE=origin/main bunx moon run --concurrency 3 :lint :typecheck :build :test
bunx knip                         # unused files, exports and dependencies
bun run format:check              # oxfmt --check (`bun run format` fixes)
bun scripts/check-dashes.ts       # no em or en dash
(cd apps/site && bunx playwright install chromium-headless-shell)
MOON_BASE=origin/main bunx moon run site:e2e   # Playwright on the production build
```

Dependency advisories appear as failures in the separate `audit.yml` workflow. It runs daily and
on demand on `main`. Run `bun run audit` locally to check advisories without blocking a pull request.

`gate.json` lists the gate steps in CI order. `scripts/gate.test.ts` keeps it equal to `ci.yml`.

One task: `bunx moon run site:test`. moon caches in `.moon/cache` (gitignored); add `--force` to
rerun a cached task. A shared moon remote cache sits behind a bearer token read from
`MOON_REMOTE_TOKEN`; unset, moon warns about a 401 and runs on the local cache, so CI passes with no
secret. Set `MOON_BASE=origin/main` when you run moon outside a checkout that has a local `main`.

The self-host image's smoke test and the chart check (`self-host:smoke`, `self-host:chart`) need
Docker, helm and kubeconform, so the gate leaves them to `self-host.yml`.

Lint rules are all errors; fix the code, do not disable a rule. `.oxlintrc.json` is the one shared
preset, with the type-aware `typescript/no-unsafe-*` rules, so a value typed `any` (`JSON.parse`,
say) is narrowed from `unknown` before use. knip (`knip.json`) fails on an unused file, export or
dependency. `scripts/check-slop.ts` fails on a TODO without an issue (`TODO(#123)`), on
commented-out code and on site text set under 14px.

**Generated and fetched files are not formatted or edited.** `.oxfmtrc.json`'s `ignorePatterns`
excludes them: `dist/`, `.astro/`, `.sources/` (fetched by `site:fetch-sources`), lockfiles, the Helm
templates, and `docs/role-state-machine.json`, which is synced from OmniSlash. `**/*.md` is ignored too.

**/tmp is scarce on some machines.** Scratch goes under `$TMPDIR`, never a hardcoded `/tmp`.

## Browser tests

The e2e suite (`apps/site/e2e/`) runs on Chromium only: a desktop and an iPhone 15 viewport, both on
Chromium. Do not add another browser. A spec for one of them only is named `*.desktop.spec.ts` or
`*.phone.spec.ts`. The headless projects run on `chromium-headless-shell`, which is all CI installs
(`.github/actions/playwright`, cached per runner image and Playwright version).

The specs prove behaviour only: each page answers, passes axe, never scrolls sideways, and the
interactive parts work. How a page looks is the visual check's (`visual.yml`, PixelSlash), never a
spec's. The `pixelslash-*` specs are the one exception, and only for the measurements `README.md`
lists.

## Pins

Three files pin what the build fetches. A pin with a workflow named beside it is moved by that bot
workflow; the other is moved by hand:

- `apps/site/pixelslash.sha`: the PixelSlash files the `/pixelslash` pages read (`pixelslash-pin.yml`).
- `apps/site/facts.sha.json`: each product's `FACTS.md`, which every product claim on the site is
  tested against (`facts-pin.yml`).
- `apps/site/uislash.sha.json`: the UISlash docs behind `/uislash`, and the `ui-react` and `themes`
  versions they must match.

## Landing

- Code changes land through pull requests; nobody pushes to `main`. Branch, gate, rebase on
  `origin/main`, push, open the PR. A push to `main` deploys.
- Commit subjects are Conventional Commits: `<type>(<scope>): <subject>`, with type one of `feat fix
  docs chore refactor test perf build ci style revert`. The squash keeps the subject.
- Stage files by name or `git add -A`; never `git commit -am` (it drops new files).
- No `Co-Authored-By` trailer and no AI attribution line, in a commit or a pull request.
- No em dash or en dash anywhere (`scripts/check-dashes.ts` fails the lint on one).

## Invariants

1. **The copy is transcribed, never written.** The words on the site come from approved copy
   (`docs/copy/` and the files in `apps/site/src/content/`), and the tests hold the built pages to it.
   A change that needs new words ships without them and says so.
2. **Every product claim is backed by that product's `FACTS.md`** at the pinned commit; the tests
   check each one.
3. **Text is never under 14px.** 16px is the baseline and 14px the one step down; `check-slop`
   fails on less.
4. **UI is composed from `@slashsuite/ui-react`** on the `@slashsuite/themes` themes. A gap in a shared
   component is filed against UISlash, not overridden here.
5. **Motion only decorates.** The base style of every element is its finished state, and every
   animation sits inside `@media (prefers-reduced-motion: no-preference)`.
6. **A secret is read from the environment, never from the tree.** No email address or phone number
   goes in the site's content.
7. **Never deploy from a machine.** Only `deploy.yml` on `main` deploys, and the live site is never
   used as a test target outside the deploy's smoke check.
