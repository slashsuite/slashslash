# slashslash pixelslash pricing: copy

Status: outline approved by the owner 2026-12-11. Drafts next. Page: `/pixelslash/pricing` (apps/site/src/pixelslash/content/pricing.ts, apps/site/src/pixelslash/pages/pricing.tsx, page description in apps/site/src/pixelslash/content/pages.ts).

## Audience

From `docs/personas/`. Written for Dana first: an engineering manager on a laptop who needs to see what it costs, the stage, and whether paid hosting is planned, without hunting. Marcus checks it fits his team. Leo checks keyboard and contrast.

## The one thing

What PixelSlash costs today, what you may do with it under its licence, and how to run all of it yourself.

## The one headline's job

One headline, the same in the h1, the footer and the share card. Its job: give the price fact in a few plain words. It can only say what the price fact says (see the gap below).

## What changes from the live page, and why

- **The licence is said once in the page body.** Today it is a bullet in the plan card (`LicenceLine`) and the "licence in brief" callout, plus the shell footer. The callout stays (it says what you may and may not do, which Dana and Sam need here); the card bullet goes. The shell footer is outside the page body and stays.
- **One new line that links the cost page** `/pixelslash/docs/what-it-costs` (ticket note of 2026-12-01).
- **Price fact (closed gap).** FACTS.md now has the price fact (pixelslash 2a1bad8, PR #454): free today with no paid feature, and paid hosting planned with no date. The drafts say no more than that. The live page's "No feature will ever sit behind a paid plan" has no fact behind it and goes.

## Section order

1. **Statement and lead.** The headline and one or two lines: what it costs today and that you can run all of it yourself. Facts: the price fact, `self-host-docker`, `self-host-cloudflare`, `from-source`, `hosted-review-app`.
2. **The plan card.** Its title, two bullets (where it runs; the promise about paid plans only if a fact backs it), and the one action (self-host it). Facts: `self-host-docker`, `self-host-cloudflare`, the price fact.
3. **The licence in brief.** Two or three lines on what you may and may not do, and the link to the licence. Facts: `licence`.
4. **What it costs to run.** One line that links `/pixelslash/docs/what-it-costs`. Facts: none beyond the link (the docs page carries the numbers).
5. **Contact line.** Unchanged shell component.
6. **Page description and share card.** One sentence for `pages.ts`. Facts: the price fact, `licence`.

## Facts and decisions log

1. Facts: pixelslash FACTS.md at 2680af62 (PR #453), approved 2026-12-11. It has no price fact (see the gap).
2. The card's licence bullet goes; the callout is the page's one licence statement.
3. Facts: the price fact landed at pixelslash 2a1bad8 (PR #454); drafts read FACTS.md at that SHA.

## Drafts

Three drafts, each from its own claude-opus-5-5 run that saw only the outline, FACTS.md at 2a1bad8 and its style brief. Letters are neutral.

### Draft A

Headline: **PixelSlash is free today, with no paid features.**

#### 1. Statement and lead

**PixelSlash is free today, with no paid features.**

The command line tool costs nothing. The review app costs nothing too, at pixelslash.dev or on your own machines.

You can run all of it yourself: the review app in Docker or on your own Cloudflare account, and the tool from a clone of the source with Bun. We plan paid hosting of the review app later. It has no date yet.

#### 2. The plan card

Title: **Free today**

- Run the review app in Docker with one `docker compose up`, or on your own Cloudflare account.
- No feature sits behind a paid plan today.

Button: **Run it yourself**

#### 3. The licence in brief

Title: **The licence in brief**

PixelSlash is under the Elastic License 2.0. You may read the source, run it, self-host it and change it.

You may not offer PixelSlash to others as a hosted service.

Link: **Read the licence**

#### 4. What it costs to run

When you host the review app yourself, your own servers carry it. Before you choose where, read [what it costs to run PixelSlash](/pixelslash/docs/what-it-costs).

#### 5. Contact line

unchanged

#### 6. Page description and share card

Page description (pages.ts): PixelSlash is free today with no paid features, and the Elastic License 2.0 lets you read, run, change and self-host it.

Share card title: **PixelSlash is free today, with no paid features.**

#### Footer

**PixelSlash is free today, with no paid features.**

### Draft B

Headline (h1, footer, share card): **PixelSlash costs nothing today.**

#### 1. Statement and lead

**PixelSlash costs nothing today.**

The CLI, self-hosting and the hosted review app at pixelslash.dev are free, and no feature sits behind a paid plan. Paid hosting of the review app is planned, with no date.

You can run all of it yourself: the review app in Docker or on your own Cloudflare account, and the CLI from a clone with `bun install`, then `bun run pixelslash`.

#### 2. The plan card

Title: **Self-hosted**

- Runs in Docker with `docker compose up`, one image and one volume, or on your own Cloudflare account (Workers, D1, R2).
- No feature sits behind a paid plan.

Button: **Self-host the review app**

#### 3. The licence in brief

Title: **Licence: Elastic License 2.0**

- You may read the source, run it, self-host it and change it.
- You may not offer it to others as a hosted service.

Link text: **Read the Elastic License 2.0**

#### 4. What it costs to run

Running costs are in the docs: **What it costs to run** (links `/pixelslash/docs/what-it-costs`)

#### 5. Contact line

unchanged

#### 6. Page description and share card

Page description (`pages.ts`): PixelSlash costs nothing today, with no feature behind a paid plan, and is under the Elastic License 2.0: you may run, change and self-host it, but not offer it to others as a hosted service.

Share card title: **PixelSlash costs nothing today.**

#### Footer

PixelSlash costs nothing today.

### Draft C

Headline (h1, footer and share card): **PixelSlash costs nothing today.**

#### 1. Statement and lead

**PixelSlash costs nothing today.**

The PixelSlash command line tool, self-hosting and the hosted review app at pixelslash.dev are free, and no feature sits behind a paid plan. Paid hosting of the review app is planned, with no date yet.

You can run all of PixelSlash yourself: the review app in Docker or on your own Cloudflare account, and the tool from a clone of the repository with Bun.

#### 2. The plan card

Title: **PixelSlash, free today**

- The review app runs in Docker, with one image, one volume and `docker compose up`, or on your own Cloudflare account (Workers, D1, R2).
- No feature of PixelSlash sits behind a paid plan today.

Button: **Self-host PixelSlash**

#### 3. The licence in brief

Title: **The licence in brief**

- PixelSlash is under the Elastic License 2.0 (Elastic-2.0).
- You may read the source, run PixelSlash, self-host it and change it.
- You may not offer PixelSlash to others as a hosted service.

Link: **Read the Elastic License 2.0**

#### 4. What it costs to run

To see what your own PixelSlash review app costs to run, read **what it costs to run PixelSlash** (links to `/pixelslash/docs/what-it-costs`).

#### 5. Contact line

unchanged

#### 6. Page description and share card

Page description (`pages.ts`): PixelSlash costs nothing today, with no feature behind a paid plan, and its Elastic License 2.0 lets you run it, self-host it and change it.

Share card title: **PixelSlash costs nothing today.**

Share card line: same as the page description.

#### Footer

PixelSlash costs nothing today.

## Style briefs

- Draft A: warm and story led.
- Draft B: terse and technical.
- Draft C: plain and direct.

## Facts pass log

- Draft A, lead: "put PixelSlash on your next pull request this afternoon, and nobody has to sign a purchase order first" cut. No fact backs a time, and the line fits any free product.
- Draft A, licence and page description: "host it for your own team" became "self-host it". The licence fact sets no team limit.
- Draft B, section 4: "Running costs for each setup" became "Running costs". The outline does not say the docs page covers each setup.
- Drafts B and C: no other change. Every line maps to `price`, `paid-hosting`, `licence`, `self-host-docker`, `self-host-cloudflare`, `from-source` or `hosted-review-app`.

## Persona knockout

The five personas in docs/personas/personas.json judged the drafts on opus. Each persona saw neutral letters and played the three pairs in both orders (six matches). The user base question came first. The panel advises; it does not decide.

| Persona | In the user base | A | B | C | Reason in brief |
| --- | --- | --- | --- | --- | --- |
| Priya | no (her page is the home page only) | 4 | 0 | 2 | A says free in plain words with no Workers, D1, R2 or bun commands. C beat B on less jargon. |
| Marcus | yes | 0 | 4 | 2 | B gives commands to copy and the infrastructure. C has the infrastructure but no CLI command. A says the least. |
| Sam | yes | 0 | 4 | 2 | B is the only draft with a command to paste, and it names the licence and both its may and may not in one place. |
| Dana | yes | 0 | 4 | 2 | B and C put paid hosting in the first paragraph; B is shorter and plain on what the licence forbids. |
| Leo | yes | 0 | 4 | 2 | B has clear link and button labels out of context and the least filler. A's labels are too generic. |
| **Total** | | **4** | **16** | **10** | |

- **Winner: Draft B** (16 of 30 matches; 16 of 24 without Priya). It won every match it played for Marcus, Sam, Dana and Leo.
- **Runner up: Draft C** (10). C against A, head to head: C 8, A 2.
- **Note:** Priya is not in this page's user base, and she put B last. Dana, the outline's first reader, put B first.

## Owner's pick

2026-12-11: the owner took Draft B.

2026-12-11: the owner said the text of Draft B is final. Draft B as it stands at commit ac0f4b5 is the approved copy.
