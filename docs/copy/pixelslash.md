# slashslash pixelslash home: copy

Status: outline, waiting for the owner's approval. No prose yet. Page: `/pixelslash` (apps/site/src/pixelslash/pages/home.tsx, page description in apps/site/src/pixelslash/content/pages.ts).

## Audience

From `docs/personas/`. The page is written for Marcus first: a senior frontend engineer, desktop or iPad, often dark mode. He came to see what PixelSlash does, a real command, and whether it fits his CI. Priya may land here from a link a developer sent her, on a phone: the first screen must say what it is without CI words. Leo checks keyboard, zoom, motion and contrast. Dana and Sam read pricing and the licence elsewhere; this page does not repeat them.

## The one thing

PixelSlash shows you what your change did to the page, as changed regions a person can accept or reject, and it runs on your machine unless you send the shots somewhere.

## The one headline's job

One headline, the same in the h1, the footer and the share card. Its job: say the outcome (you see what your change did to the page) in plain words a non-engineer understands, with no tool names and no claim of speed. The current h1, "See what your change did to the page.", already does this job; the drafts may keep it or beat it.

## What changes from the live page, and why

- **The licence is said once.** Today it is in the hero (`LicenceLine`), in the "in place of" line ("source-available") and in the footer. It stays in the shell footer only. The page body names no licence.
- **The features read as what you get, not as flags.** Today the cards read as CLI flags and image names (`--routes`, `ghcr.io/...`, `j`/`k`). Each card says the result for the reader in one or two lines; commands live in the install section and in the docs the card links to.
- **No rival names.** Today a line names three rival services. FACTS.md has no checked fact against any of them, so the page names none (the compare page carries that). It may say what PixelSlash is in its own terms.

## Section order

1. **Hero.** The lockup, the headline, the stage line (alpha, from `stage.ts`), one lead of one or two sentences, and three actions (get started, hosted review app, docs). The lead says what it does and where it runs, and nothing else. Facts: `what-it-is`, `local-unless-upload`, `hosted-review-app`, `self-host-docker`, `self-host-cloudflare`.
2. **The slash demo.** Unchanged; no words to write.
3. **How it runs, three steps.** Capture, diff, review: one line each and one section line. Facts: `compare-two-urls`, `compare-two-pngs`, `waits-for-page-to-settle`, `perceptual-diff`, `moved-blocks`, `upload-to-review-app`. The section line must not name a rival.
4. **What it does, seven cards.** Each card: a short title and one or two lines on the result for the reader. Proposed cards and their facts:
   1. Real changes, not noise: `perceptual-diff`, `moved-blocks`, `wasm-diff-engine`.
   2. Pages that have settled: `waits-for-page-to-settle`, `capture-actions`.
   3. Every page, story and screen: `many-pages`, `storybook-stories`, `native-screenshots`.
   4. Same shot every run, flaky shots named: `pinned-capture-image`, `flaky-shot-detection`.
   5. A person decides, and CI waits: `upload-to-review-app`, `review-app-keyboard`, `block-ci-on-review`, `github-status-and-comment`.
   6. Your coding agent can review too: `mcp-server`.
   7. Design system and accessibility checks: `design-system-judge`, `accessibility-checks` (say both are optional).
5. **Install it.** The copyable commands stay as they are (they are code, not copy). One short line beside them on npm and Bun, one on running from a clone. Facts: `npm-cli`, `npm-playwright-helper`, `from-source`, `compare-two-pngs`.
6. **Close.** A title and one or two lines on where a shot goes, and two actions (how it works, security). Facts: `local-unless-upload`, `server-ai-explanations`.
7. **Page description and share card.** One sentence for `pages.ts` (meta description and share card), using the headline. Facts: `what-it-is`.

## Facts and decisions log

1. Facts: pixelslash FACTS.md on origin/main, checked at 2680af62 (pixelslash PR #453), approved by the owner on 2026-12-11. The site's pinned facts (`apps/site/pixelslash.sha`) must move to that commit in the transcription ticket.
2. The page names no rival: no fact sets PixelSlash against one.
3. Commands in the install code block are not copy and are not drafted.
