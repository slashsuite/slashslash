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

## Drafts

Each draft came from a separate run that saw only the approved outline, FACTS.md and its own style brief. Each line was checked against FACTS.md at 2680af62. The facts pass changed four lines (logged below).

### Draft A

Headline (h1, footer, share card): **See what your change did to the page.** [facts: what-it-is]

### 1. Hero

- Headline (h1): See what your change did to the page. [facts: what-it-is]
- Stage line: Alpha [facts: what-it-is]
- Lead: PixelSlash compares two versions of a web page and marks each changed region for a person to accept or reject. It runs on your machine; review runs at pixelslash.dev, or on your own Docker or Cloudflare. [facts: what-it-is, local-unless-upload, hosted-review-app, self-host-docker, self-host-cloudflare]
- Button 1: Get started [facts: npm-cli]
- Button 2: Hosted review app [facts: hosted-review-app]
- Button 3: Docs [facts: docs-site]

### 2. The slash demo

No copy.

### 3. How it runs, three steps

- Section line: Capture, diff, review. Nothing leaves your machine until step three. [facts: local-unless-upload, upload-to-review-app]
- Step 1 title: Capture
  - Line: Shoots two running URLs in headless Chromium once fonts, images, network and main thread settle. Or bring two PNGs. [facts: compare-two-urls, waits-for-page-to-settle, compare-two-pngs]
- Step 2 title: Diff
  - Line: Perceptual diff. Anti-aliasing and sub-pixel noise drop out; a moved block reports as one move. [facts: perceptual-diff, moved-blocks]
- Step 3 title: Review
  - Line: pixelslash upload sends the shots to a review app. A person accepts or rejects each change. [facts: upload-to-review-app]

### 4. What it does, seven cards

1. Title: Changed regions, not pixel counts
   - Line 1: Anti-aliasing, faint noise and sub-pixel shifts are told apart from a real change. A block moved 4 px with identical content is one moved region. [facts: perceptual-diff, moved-blocks]
   - Line 2: One Rust diff engine, compiled to WebAssembly, in the CLI and the review app. No JavaScript fallback. [facts: wasm-diff-engine]
2. Title: Shot after the page settles
   - Line 1: Waits for fonts, decoded images, network, two animation frames and an idle main thread. Fails at a timeout; never shoots early. [facts: waits-for-page-to-settle]
   - Line 2: Click, hover, type or advance the paused clock before the shot, so a menu opens the same way each run. [facts: capture-actions]
3. Title: Routes, stories, native screens
   - Line 1: A list of paths in one run, or two folders of shots. Every story of a running Storybook 7 or later, read from its index. [facts: many-pages, storybook-stories]
   - Line 2: Android and iOS PNGs from Maestro or any tool, paired with web shots by name and theme. [facts: native-screenshots]
4. Title: Pinned renderer, flaky shots named
   - Line 1: pixelslash capture shoots inside a pinned container image and records what rendered each shot. [facts: pinned-capture-image]
   - Line 2: Each changed shot is shot again. If the two disagree it is flagged flaky, and pixelslash flake names the cause locally. [facts: flaky-shot-detection]
5. Title: A person decides; CI waits
   - Line 1: j and k move through a build, a accepts, r rejects. pixelslash status --wait holds the CI job until someone has decided. [facts: review-app-keyboard, block-ci-on-review, upload-to-review-app]
   - Line 2: One commit status and one comment per pull request on GitHub. [facts: github-status-and-comment]
6. Title: Your coding agent reviews too
   - Line 1: pixelslash mcp is an MCP server. An agent reads builds and changed shots, then accepts or rejects a change. [facts: mcp-server]
7. Title: Design system and accessibility, both optional
   - Line 1: Optional: a local vision model (mlx or ollama) checks each shot against your component images. No judge installed means no violations reported. [facts: design-system-judge]
   - Line 2: Optional: axe-core lists WCAG A and AA violations new on Branch. The exit code does not change. [facts: accessibility-checks]

### 5. Install it

- Line beside the commands (npm and Bun): From npm. The CLI runs on Bun; the Playwright helper runs on Node. [facts: npm-cli, npm-playwright-helper]
- Line beside the commands (clone): Or run it from a clone with Bun. Comparing two PNGs needs no browser. [facts: from-source, compare-two-pngs]

### 6. Close

- Title: Shots go only where you send them [facts: local-unless-upload]
- Line 1: Shots leave your machine only through pixelslash upload or --upload, and only to the server you name. [facts: local-unless-upload]
- Line 2: If a project names its own AI model, the review app sends it crops of changed regions, never a whole shot. [facts: server-ai-explanations]
- Button 1: How it works [facts: none, link]
- Button 2: Security [facts: none, link]

### 7. Page description and share card (pages.ts)

- Description: See what your change did to the page: PixelSlash compares two versions of a web page and marks each changed region for a person to accept or reject. [facts: what-it-is]

### Draft B

Headline (h1, footer, share card): See what your change did to the page. [facts: what-it-is]

### 1. Hero

- Headline (h1): See what your change did to the page. [facts: what-it-is]
- Stage line: Alpha [facts: what-it-is]
- Lead: PixelSlash shows what changed on a web page between two versions, in a report you open in your browser. It runs on your machine, and your shots stay there until you upload them to a review app you host or to ours. [facts: what-it-is, local-unless-upload, hosted-review-app, self-host-docker, self-host-cloudflare]
- Button: Get started [facts: npm-cli]
- Button: Open the review app [facts: hosted-review-app]
- Button: Read the docs [facts: docs-site]

### 2. The slash demo

No copy. The demo stays as it is.

### 3. How it runs

- Section line: Three steps take you from two versions of a page to a decision on each change. [facts: compare-two-urls, perceptual-diff, upload-to-review-app]
- Step 1, Capture: Point it at two running URLs, or give it two PNGs. Each shot waits until the page has settled. [facts: compare-two-urls, compare-two-pngs, waits-for-page-to-settle]
- Step 2, Diff: It marks the regions that really changed. A block that only moved shows as one move, with its distance. [facts: perceptual-diff, moved-blocks]
- Step 3, Review: Open the report, or upload the shots so a person accepts or rejects each change. [facts: compare-two-pngs, upload-to-review-app]

### 4. What it does (seven cards)

1. **Title:** Only the changes that count [facts: perceptual-diff, moved-blocks]
   **Lines:** Anti-aliasing, faint noise and sub-pixel shifts are told apart from a real change. A moved block is one region ("moved down 4 px, content identical"), and the diff is the same Rust module, compiled to WebAssembly, in the CLI and the review app. [facts: perceptual-diff, moved-blocks, wasm-diff-engine]

2. **Title:** Shots of a settled page [facts: waits-for-page-to-settle]
   **Lines:** Each shot waits for fonts, decoded images, the network and an idle main thread, and fails at a timeout instead of shooting early. A route or story can click, hover, type or move the paused clock first, so a menu is shot the same way every time. [facts: waits-for-page-to-settle, capture-actions]

3. **Title:** Pages, stories and app screens [facts: many-pages, storybook-stories, native-screenshots]
   **Lines:** Compare a list of paths, or two folders of shots, in one run. Shoot every story of a running Storybook 7 or later, and pair Android and iOS shots with web shots of the same name and theme. [facts: many-pages, storybook-stories, native-screenshots]

4. **Title:** The same shot on every run [facts: pinned-capture-image]
   **Lines:** Capture runs inside a pinned container image and records what rendered each shot. A changed shot is shot again and flagged as flaky when the two disagree, and you can reproduce it locally to see the cause. [facts: pinned-capture-image, flaky-shot-detection]

5. **Title:** A person decides, and CI waits [facts: upload-to-review-app, block-ci-on-review]
   **Lines:** In the review app a person accepts or rejects each change, with j, k, a and r on the keyboard. A CI job can wait for that decision, and GitHub gets a commit status and one comment per pull request. [facts: upload-to-review-app, review-app-keyboard, block-ci-on-review, github-status-and-comment]

6. **Title:** Your coding agent can review [facts: mcp-server]
   **Lines:** PixelSlash runs as an MCP server. A coding agent can read builds and changed shots, and accept or reject a change. [facts: mcp-server]

7. **Title:** Design system and accessibility checks, if you want them [facts: design-system-judge, accessibility-checks]
   **Lines:** Turn on a local vision model to check each shot against your design system's component images. Turn on axe-core to list the WCAG A and AA violations that are new on Branch. [facts: design-system-judge, accessibility-checks]

### 5. Install it

(The install commands are code and stay as they are.)

- Line beside the npm and Bun commands: Install the CLI from npm. It runs on Bun, not Node. The Playwright helper installs from npm and runs on Node. [facts: npm-cli, npm-playwright-helper]
- Line beside the clone commands: Or run it from a clone of the repository with Bun. Two PNGs need no browser to compare. [facts: from-source, compare-two-pngs]

### 6. Close

- **Title:** Your shots go only where you send them [facts: local-unless-upload]
- **Lines:** Shots leave your machine only when you upload them, and only to the server you name. If a project names its own AI model, the review app sends it crops of the changed regions, never a whole shot. [facts: local-unless-upload, server-ai-explanations]
- Button: How it works [facts: none, link]
- Button: Security [facts: none, link]

### 7. Page description and share card

- pages.ts description: See what your change did to the page: PixelSlash shows what changed between two versions of a web page, in a report you open in your browser. [facts: what-it-is]
- Share card headline: See what your change did to the page. [facts: what-it-is]

### Draft C

Headline (h1, footer, share card): **See what your change did to the page.** [facts: what-it-is]

### 1. Hero

Stage line: Alpha [facts: what-it-is]

H1: See what your change did to the page. [facts: what-it-is]

Lead:
You make a small change, and two screens away a button moves where nobody looks. [facts: what-it-is]
PixelSlash shows you each place the page changed, and your shots stay on your machine until you send them to a review app, at pixelslash.dev or on one you run yourself in Docker or on Cloudflare. [facts: what-it-is, local-unless-upload, hosted-review-app, self-host-docker, self-host-cloudflare]

Buttons:
- Get started [facts: npm-cli]
- Open the hosted review app [facts: hosted-review-app]
- Read the docs [facts: docs-site]

### 2. The slash demo

No copy. Unchanged.

### 3. How it runs, three steps

Section line: From your branch to a person's yes or no. [facts: upload-to-review-app]

1. **Capture.** It opens your Main and Branch pages, waits for them to settle, then takes each shot; two PNGs you already have work as well. [facts: compare-two-urls, waits-for-page-to-settle, compare-two-pngs]
2. **Diff.** It marks the regions that really changed and calls a block that only slid down a move, with the distance. [facts: perceptual-diff, moved-blocks]
3. **Review.** Upload the shots, and a person accepts or rejects each change in the review app. [facts: upload-to-review-app]

### 4. What it does, seven cards

1. **Only the changes that count** [facts: perceptual-diff]
   Anti-aliasing, faint noise and sub-pixel shifts are set apart from a real change, and a card that moved 4 px with its content intact shows as one moved region. [facts: perceptual-diff, moved-blocks]
   The diff is a Rust crate compiled to WebAssembly, the same module in the CLI and in the review app. [facts: wasm-diff-engine]

2. **Shots of a page that has settled** [facts: waits-for-page-to-settle]
   Before each shot it waits for fonts, decoded images, the network, two animation frames and an idle main thread, and it fails at a timeout instead of shooting early. [facts: waits-for-page-to-settle]
   A route can click, hover, type or move the paused clock forward first, so a menu or a delayed panel looks the same in every shot. [facts: capture-actions]

3. **Every page, story and screen** [facts: many-pages, storybook-stories, native-screenshots]
   Compare a list of routes in one run, or every story in a running Storybook 7 or later with no route list at all. [facts: many-pages, storybook-stories]
   Android and iOS shots pair up with the web shots of the same name and theme. [facts: native-screenshots]

4. **The same shot on every run** [facts: pinned-capture-image]
   Capture runs inside a pinned container image and records what rendered each shot. [facts: pinned-capture-image]
   Each changed shot is taken again, and when the two disagree it is flagged as flaky, with a local command that reproduces it and names the cause. [facts: flaky-shot-detection]

5. **A person decides, and CI waits** [facts: upload-to-review-app, block-ci-on-review]
   In the review app you go through a build from the keyboard and accept or reject each change. [facts: upload-to-review-app, review-app-keyboard]
   Your CI job can wait until someone has decided, and the pull request gets a commit status and one comment per pull request. [facts: block-ci-on-review, github-status-and-comment]

6. **Your coding agent can review too** [facts: mcp-server]
   PixelSlash runs as an MCP server, so a coding agent can read builds and changed shots and accept or reject a change. [facts: mcp-server]

7. **Design system and accessibility checks, if you want them** [facts: design-system-judge, accessibility-checks]
   If you turn it on, a local vision model checks each shot against your design system's component images. [facts: design-system-judge]
   If you turn it on, axe-core lists the WCAG A and AA violations that are new on your branch, and it never changes the exit code. [facts: accessibility-checks]

### 5. Install it

(Commands stay as they are. Not drafted.)

Line beside the commands: The CLI installs from npm and runs on Bun, and the Playwright helper runs on Node to take shots from your own tests. [facts: npm-cli, npm-playwright-helper]
Line on a clone: Working from a clone? Install with Bun and run it from the repository. [facts: from-source]
Optional short note: Start with two PNGs and you need no browser at all. [facts: compare-two-pngs]

### 6. Close

Title: Your shots go where you send them, and nowhere else. [facts: local-unless-upload]
Line: A shot leaves your machine only when you upload it, and then only to the server you name. [facts: local-unless-upload]
Line: If your project names its own model, the review app sends it crops of the changed regions to explain each change, never a whole shot. [facts: server-ai-explanations]

Buttons:
- How it works [facts: what-it-is]
- Security [facts: local-unless-upload]

### 7. Page description and share card

Description (pages.ts, meta and share card): See what your change did to the page: PixelSlash shows what changed between two versions of a web page, and a person accepts or rejects each change. [facts: what-it-is]

Share card title: See what your change did to the page. [facts: what-it-is]

### Footer

See what your change did to the page. [facts: what-it-is]

## Style briefs

- Draft A: terse and technical.
- Draft B: plain and direct.
- Draft C: warm and story led.

## Facts pass log

- Draft C, lead: "You merged" became "You make". PixelSlash shows a change before the merge.
- Draft C, card 5: "one comment that stays current" became "one comment per pull request", as in github-status-and-comment.
- Draft A, stage line: "CLI 0.11.1" cut. A version number goes stale at each release.
- Draft A, card 1 title: "counted honestly" became "not pixel counts" (perceptual-diff). "Honestly" claims nothing a reader can check.

## Persona knockout

The five personas in docs/personas/personas.json judged the drafts on opus. Each persona saw neutral letters and played the three pairs in both orders (six matches). The user base question came first. The panel advises; it does not decide.

| Persona | In the user base | A | B | C | Reason in brief |
| --- | --- | --- | --- | --- | --- |
| Priya | yes | 0 | 2 | 4 | C opens with the problem in her words ("a button moves where nobody looks"). A puts hosts and Chromium on her first screen. |
| Marcus | yes | 4 | 2 | 0 | A names the commands, the flags and the exit code behaviour. He reads the C story as gloss. |
| Sam | yes | 4 | 2 | 0 | A names the commands and the self-host targets. He reads the C opener as a sales page. No draft states the licence. |
| Dana | no (she lands on compare or pricing) | 4 | 2 | 0 | A is specific about where it runs and what is optional. No draft says what it costs. |
| Leo | yes | 4 | 0 | 2 | A names the keys, the settle rules and that axe-core never changes the exit code. |
| **Total** | | **16** | **8** | **6** | |

- **Winner: Draft A** (16 of 30 matches; 12 of 24 without Dana). It won every match it played for Marcus, Sam, Dana and Leo.
- **Runner up: Draft B** (8). B against C, head to head: B 6, C 4.
- **Note on the first screen:** Priya is the audience for the first screen in the outline, and she put A last. The C lead was the only thing that worked for her.

## Owner's pick

2026-12-11: the owner took Draft A.

2026-12-11: the owner said the text of Draft A is final. Draft A as it stands at commit e74dbe1 is the approved copy.

2026-12-11 correction to the facts log: the site reads FACTS.md at the commit in `apps/site/facts.sha.json`, not `apps/site/pixelslash.sha`. The transcription moves the facts pin to 9344819; pixelslash.sha stays.
