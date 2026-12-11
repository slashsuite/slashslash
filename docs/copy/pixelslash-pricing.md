# slashslash pixelslash pricing: copy

Status: outline, waiting for the owner's approval. No prose yet. Page: `/pixelslash/pricing` (apps/site/src/pixelslash/content/pricing.ts, apps/site/src/pixelslash/pages/pricing.tsx, page description in apps/site/src/pixelslash/content/pages.ts).

## Audience

From `docs/personas/`. Written for Dana first: an engineering manager on a laptop who needs to see what it costs, the stage, and whether paid hosting is planned, without hunting. Marcus checks it fits his team. Leo checks keyboard and contrast.

## The one thing

What PixelSlash costs today, what you may do with it under its licence, and how to run all of it yourself.

## The one headline's job

One headline, the same in the h1, the footer and the share card. Its job: give the price fact in a few plain words. It can only say what the price fact says (see the gap below).

## What changes from the live page, and why

- **The licence is said once in the page body.** Today it is a bullet in the plan card (`LicenceLine`) and the "licence in brief" callout, plus the shell footer. The callout stays (it says what you may and may not do, which Dana and Sam need here); the card bullet goes. The shell footer is outside the page body and stays.
- **One new line that links the cost page** `/pixelslash/docs/what-it-costs` (ticket note of 2026-12-01).
- **Facts gap.** FACTS.md has no fact on price: nothing says that pixelslash.dev or the tool costs nothing, and `plan-limits` says an operator can set plans. The live page says "Free", "no paid plan to buy" and "No feature will ever sit behind a paid plan". Until FACTS.md has a price fact, the drafts cannot say any of this. This needs the owner's answer and a facts ticket before drafts start.

## Section order

1. **Statement and lead.** The headline and one or two lines: what it costs today and that you can run all of it yourself. Facts: the price fact (missing), `self-host-docker`, `self-host-cloudflare`, `from-source`, `hosted-review-app`.
2. **The plan card.** Its title, two bullets (where it runs; the promise about paid plans only if a fact backs it), and the one action (self-host it). Facts: `self-host-docker`, `self-host-cloudflare`, the price fact.
3. **The licence in brief.** Two or three lines on what you may and may not do, and the link to the licence. Facts: `licence`.
4. **What it costs to run.** One line that links `/pixelslash/docs/what-it-costs`. Facts: none beyond the link (the docs page carries the numbers).
5. **Contact line.** Unchanged shell component.
6. **Page description and share card.** One sentence for `pages.ts`. Facts: the price fact, `licence`.

## Facts and decisions log

1. Facts: pixelslash FACTS.md at 2680af62 (PR #453), approved 2026-12-11. It has no price fact (see the gap).
2. The card's licence bullet goes; the callout is the page's one licence statement.
