# slashslash

The source of **[slashslash.build](https://slashslash.build)**, the public site for the Slash suite
(PixelSlash, ToggleSlash, FlakeSlash, TaskSlash, UISlash, OmniSlash and BundleSlash).

Built to static HTML with [Astro](https://astro.build). The pages in `apps/site/src/pages/`:

- `/` is written for a CEO, COO or CFO: "See what a change really does, before your customers do." It
  explains, with no code on screen, how a change reaches customers today, what nobody checks, what that
  costs and what slashslash adds, then asks four questions.
- `/how-it-works` follows one change through the suite as an illustrated storybook, step by step.
- `/developers` holds the developer detail: a short intro that points to `/how-it-works`, quick-start
  commands for every built product, self-hosting PixelSlash and ToggleSlash in one container, every
  product in detail with its status label and licence line, and its own questions.
- one home per tool: `/flakeslash`, `/toggleslash`, `/taskslash` and `/omnislash`, each built from the
  same tool page layout (`src/tools/ToolPage.astro`).
- `/pixelslash` and its subpages: `/pixelslash/how-it-works`, `/pixelslash/compare`, `/pixelslash/pricing`,
  `/pixelslash/security`, `/pixelslash/self-host`, and the docs under `/pixelslash/docs`, which have a search box.
- `/uislash` and a page per UISlash component (`/uislash/<component>`), built from the UISlash docs, with a
  component search, plus `/uislash/llms.txt` for coding agents.
- `/404` and the generated `sitemap.xml` and PixelSlash `search-index.json`.

Every page sits in the Slash shell: a header, and a sidebar that lists the suite pages and each tool with its
own pages (`src/shell/sections.ts`). On a phone the sidebar is a Menu that works without script. The home
pages are read by scrolling, with nothing to click. No database, accounts, form or cookie.

## Layout

A [Bun workspaces](https://bun.sh/docs/install/workspaces) monorepo run with [moon](https://moonrepo.dev):

- `apps/site`: the site (moon project `site`).
- `scripts`: repo checks, such as `scripts/check-slop.ts`, `scripts/check-dashes.ts` and
  `scripts/check-workflows.ts` (moon project `scripts`).
- `packages/`: shared packages, none yet.
- `self-host`: the one self-host image and the Proxmox install script (moon project `self-host`).
- `skills/`: guides for coding agents, such as `skills/self-host` for running your own instance.
- `docs/`: the approved copy (`docs/copy/`), the reader personas the copy is checked against
  (`docs/personas/`) and the role state machine `/how-it-works` follows.

[`AGENTS.md`](AGENTS.md) holds the gate, the landing rules and the invariants, and
[`CONTRIBUTING.md`](CONTRIBUTING.md) the short version. [`GLOSSARY.md`](GLOSSARY.md) gives the words the site,
the code and the docs use, one meaning each. Report a vulnerability as
[`SECURITY.md`](SECURITY.md) says, never in a public issue.

`.moon/workspace.yml` lists the projects, each project's `moon.yml` holds its tasks, and
`.moon/tasks/all.yml` the root files every task depends on. moon caches each task in `.moon/cache`, so an
unchanged task is a cache hit. From here on, a path such as `src/content/site.ts` is under `apps/site/`.

## Develop

Needs [Bun](https://bun.sh).

```bash
bun install
bun run dev                     # the site's dev server, http://localhost:4321
bunx moon run site:build        # static output in apps/site/dist/
cd apps/site && bun run preview # serve apps/site/dist/
```

The `/pixelslash` pages are built from PixelSlash files fetched at the commit in `apps/site/pixelslash.sha`.
`.github/workflows/pixelslash-pin.yml` moves that pin: every hour, when a fetched file has changed on PixelSlash
main, it opens a pull request that moves the pin, gates it, merges it when green and starts the deploy. Run it
by hand with `gh workflow run pixelslash-pin.yml`.

Two more pins sit beside it. `apps/site/facts.sha.json` pins each product's `FACTS.md`, which the tests hold
every product claim to, and `apps/site/uislash.sha.json` pins the UISlash docs behind `/uislash` and the
`@slashsuite/ui-react` and `@slashsuite/themes` versions they must match. `site:fetch-sources` downloads all
of it into `apps/site/.sources/` (gitignored) before every build.

`.github/workflows/facts-pin.yml` moves the facts pins the same way: every hour, for each product whose
`FACTS.md` has changed on its main, it moves that product's pin, all of them in one pull request, gates it,
merges it when green and starts the deploy. A `FACTS.md` that drops a claim the site still makes turns the
gate red, and the pull request stays open with the failure in its body. A product that cannot be read is
skipped: the others still move, merge and deploy, and the job ends red naming it. The gate downloads every
product's pinned `FACTS.md`, so a product whose files are gone too still turns it red. When every product was read
and none moved, a facts pull request still open is closed and its branch deleted. Run it by hand with
`gh workflow run facts-pin.yml`.

## Check

```bash
bun run lint          # every project's lint: site:lint (oxlint --type-aware, warnings fail), scripts:lint
                      # (oxlint --type-aware, scripts/check-slop.ts, personas.ts --check) and self-host:lint,
                      # then scripts/check-dashes.ts (no em or en dash in any tracked file) and knip
bun run typecheck     # site:typecheck (astro check), scripts:typecheck (tsc) and self-host:typecheck
bun run format:check  # oxfmt --check; `bun run format` fixes it
bun run build         # site:build
bun run test          # site:test, which builds first, scripts:test and self-host:test
bunx moon run site:e2e
```

Dependency advisories appear as failures in the separate `audit.yml` workflow. It runs daily and
on demand on `main`. Run `bun run audit` locally to check advisories without blocking a pull request.

The moon scripts run `moon run --concurrency 3 :<task>` across the projects. CI (`ci.yml`) first runs
`scripts/check-workflows.ts` over the workflows, which refuses a trigger a fork could drive with more than a
read-only token and a self-hosted runner, then a frozen install, `bunx moon run --concurrency 3 :lint :typecheck
:build :test`, knip, `format:check` and the dash check. It then runs the browser tests as its own step,
`bunx moon run site:e2e` (Playwright, the production build on a Chromium desktop and a Chromium phone), after
installing `chromium-headless-shell` through `.github/actions/playwright`, which caches the browser and its
system libraries per runner image and Playwright version. Locally, install it once with
`(cd apps/site && bunx playwright install chromium-headless-shell)`.

The tests read `apps/site/dist/` and check the agreed copy and its order, that every product shows its status label,
that made-up material says so, that no privacy claim and no forbidden word is present, that nothing is hidden
or in a start state without motion, that every page links the one stylesheet, and that the site is open to
search engines (`robots.txt`, `sitemap.xml`, a canonical address per page, no robots meta tag).

Vitest checks page files, links, declared assets and basic accessibility markup directly in the build.
Deploy smoke checks HTTP responses. Playwright exercises the theme toggle, docs search, storybook,
hero motion and UISlash menu, with targeted phone overflow and axe contrast checks.
How a page looks is the visual check's, never a spec's: no style, class, geometry, pixel or
screenshot assertion goes in `apps/site/e2e/`. The one exception is the `pixelslash-*` specs, and only for
what they measure today: section headings a step below the title, full and level card rows, no near
empty docs card and no section with a bare right side, the centred heroes on one centre line, the pricing plan above the fold, the `--upload` flag on one line, one filled hero action, the hero's
actions on one row and the demo's chips in their bar below the shot on a phone (their text 14px or more), and
the accent's contrast and the inks on the docs landing and pricing. Each reading of a computed style or a
bounding box carries a lint disable that says why.

### Visual check

`.github/workflows/visual.yml` captures the representative layouts named in `apps/site/pixelslash.config.ts`
in Slash Day and Slash Night on a desktop (1440×900) and a phone (393×852). The site keeps one
representative tool home, docs article, and UISlash component docs page for their shared layouts.
UISlash captures the component stories in its own Storybook. Add a capture here when the site adds a layout.
PixelSlash uploads the shots to the `slashslash-site` project, which diffs a pull request against main
and posts its check. Pull requests and main pushes that only touch tests, the gate manifest, or the README
skip the workflow. The server's address is the `PIXELSLASH_SERVER` secret and the upload token is
`PIXELSLASH_TOKEN`; without the token the job skips with a notice and passes. The PixelSlash CLI is pinned to
one commit in the workflow.

To shoot locally (no upload), with a pixelslash checkout at that commit beside this repo, `bun install` run in it,
and Chromium installed from its `packages/engine` (`bunx playwright install chromium`):

```bash
bunx moon run site:build
cd apps/site
bun ../../../pixelslash/packages/cli/src/index.ts capture --config pixelslash.config.ts --out "$TMPDIR/site-shots"
# one page: add --only <route name>, e.g. --only index or --only pixelslash-docs
```

Add `--upload` (with `PIXELSLASH_TOKEN` and `PIXELSLASH_SERVER` set) to send a build to the server. A new page
needs nothing here: it is in the sitemap, so it is shot. A changed shot is read before it is approved; an
unexpected change is fixed, not approved.

## How the page is built

Astro renders every page to HTML at build time (`src/pages/`), on one layout, `src/layouts/Slash.astro`, which
puts each page on the Slash shell (`src/shell/`): the header, the sidebar and the footer, in the page's
section (the suite or one tool). The pages are React components grouped by page (`src/home/`,
`src/how-it-works/`, `src/developers/`, `src/tools/` for the tool homes, `src/pixelslash/`, `src/uislash/`),
the drawings are
in `src/illustrations/`, and the words are in `src/content/`. Only a few things run in the browser:

- the light/dark toggle (an inline script in the layout),
- the motion island (`src/illustrations/motion.tsx`, `client:load`) on `/`, which plays each drawing once as it
  scrolls into view,
- the quick-start and self-host blocks on `/developers` (`Today` and `SelfHost`, `client:visible`), with their
  copy buttons,
- the hero command and the try-it block on each tool home (`HeroCode` and `TryIt`, `client:visible`),
- the docs search on the PixelSlash docs pages (`DocsSearch`, `client:idle`),
- the storybook on `/how-it-works` (`StorybookSection`, `client:visible`),
- the component search and the docs frame on the `/uislash` pages (`SearchIsland` and `DocsFrame`,
  `client:load`).

The layout carries an inline script that runs before first paint: it applies the stored or system colour
scheme, so there is no flash. The home adds its own guard that sets the `motion` class when the reader allows
motion and takes it off again if the motion island has not started within 3 seconds, so no start state can hide
the copy.

**Motion only decorates.** Everything is SVG and CSS. The base style of every element is its finished state;
start states sit under `.motion ...:not(.played)`, and every animation is inside
`@media (prefers-reduced-motion: no-preference)`. A test refuses one outside it.

## Things to change in one place

- `src/content/site.ts`: the name, the address (`SITE_URL`, which makes the share image's URL absolute) and
  the contact line. Never put an email address or a phone number there.
- `src/content/products.ts`: the seven products and their status labels.
- `TOGGLESLASH_REPO_URL` in `src/content/site.ts` names the public ToggleSlash repository, and the page links it.

## Design system

The shell, the type, the pills, the code blocks, the links and the theme toggle come from `@slashsuite/ui-react`,
on the Slash Day and Slash Night themes of `@slashsuite/themes`. `src/styles.css` is the one stylesheet: Tailwind,
the themes, and the plain CSS of the one-off drawings (`src/illustrations/`), each on the themes' variables.

Fonts are self-hosted and subset (`apps/site/public/fonts/`, licences beside them): Inter for text,
JetBrains Mono for code. The mono subset holds ASCII plus nbsp and the middle dot, so code on the page must
stay within those; a missing glyph means re-subsetting.

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`: it checks and builds on a GitHub-hosted runner, then a
second job, the only one that holds the Cloudflare token (in the `production` environment), uploads
`apps/site/dist/` to Cloudflare Pages with `wrangler pages deploy`. Pull requests run `ci.yml`, which gets the moon
cache read token, `visual.yml` and `self-host.yml`, which pushes no image from a pull request; the Cloudflare
token stays with the deploy job.

Every page names the commit it was built from in a hidden `<meta name="build-commit">` in its head. To see
which commit is live:

```sh
curl -s https://slashslash.build/ | grep build-commit
```

The workflow passes its commit to the build as `BUILD_COMMIT`, and after the upload its `smoke` job checks
that the live home page names that commit, retrying for up to two minutes while the edge catches up. A
local build without `BUILD_COMMIT` reads `git rev-parse HEAD` (with `-dirty` on a dirty tree), and a moon
cache hit there can carry an older commit; only CI deploys, so that never reaches the live site.

## Shared build cache

Moon reads the shared remote cache when `MOON_REMOTE_TOKEN` holds a read token. Without it, Moon uses
the local cache. CI keeps Playwright results local and reuses the site build within the gate. Visual
reads shared build artifacts in read-only mode. Only the trusted Deploy build on `main` can write to
the shared cache, and its `BUILD_COMMIT` input keeps the deployment artifact tied to that revision.

## Licence

Code: MIT, see [LICENSE](LICENSE). The copy, images, logos and product names are not licensed for reuse; see
[NOTICE](NOTICE).
