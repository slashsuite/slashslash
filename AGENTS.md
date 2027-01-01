# slashslash

## The gate

Run every step in [gate.json](gate.json) in order from the worktree root, with the listed environment settings. Fix lint errors without disabling rules. Use `MOON_BASE=origin/main` when running Moon without a local `main`. Do not hand-edit or format generated or fetched files. Use `$TMPDIR` for scratch.

For self-host changes, also pass `self-host:chart` and `self-host:smoke` in [the self-host workflow](.github/workflows/self-host.yml). The [daily audit](.github/workflows/audit.yml) runs separately.

## Browser tests

Use Chromium only, with desktop and iPhone 15 projects. Name viewport-specific specs `*.desktop.spec.ts` or `*.phone.spec.ts`. Test behaviour, with targeted axe and horizontal overflow checks. Check static pages in the built output with Vitest, never with a browser sweep of every route. Use [PixelSlash](.github/workflows/visual.yml) for appearance. Only `pixelslash-*` specs may test the measurements listed in [README.md](README.md).

## Pins

The [PixelSlash](.github/workflows/pixelslash-pin.yml) and [product facts](.github/workflows/facts-pin.yml) workflows update their site pins. Update `apps/site/uislash.sha.json` by hand and keep its docs pin aligned with the `@slashsuite/ui-react` and `@slashsuite/themes` versions.

## Landing

Land through a PR. Never push to `main`. Gate the branch and rebase on `origin/main` before pushing. Stage by path or with `git add -A`. Never use `git commit -am`. Use an area-scoped Conventional Commit subject, which the squash keeps. Allowed types are `feat fix docs chore refactor test perf build ci style revert`. Omit AI attribution and `Co-Authored-By` trailers from commits and PRs.

## Invariants

- Transcribe site copy from `docs/copy/` and `apps/site/src/content/`. If approved wording is missing, ship without it and report the gap.
- Back every product claim with its pinned `FACTS.md`.
- Keep text at 14px or larger.
- Compose UI with `@slashsuite/ui-react` on `@slashsuite/themes`. File shared component gaps with UISlash and leave those components unchanged here.
- Use motion only as decoration. Give elements their finished state in the base style. Animate only for `prefers-reduced-motion: no-preference`.
- Read secrets from the environment and keep them out of the tree. Keep email addresses and phone numbers out of site content.
- Deploy the site only through [deploy.yml](.github/workflows/deploy.yml) on `main`. Use the live site as a test target only in that workflow's smoke check.
