import type { Claim } from "#/content/facts";

/*
 * The pricing page's words, transcribed from the approved copy. Each product claim cites PixelSlash's facts
 * (facts.built.test.ts). PixelSlash costs nothing today, no feature sits behind a paid plan, and paid hosting
 * of the review app is planned with no date.
 */

/** The page's one statement, also the share card's headline. */
export const STATEMENT: Claim = {
  text: "PixelSlash costs nothing today.",
  facts: ["pixelslash/price"],
};

/** The two paragraphs under the statement, in order. */
export const LEAD: readonly Claim[] = [
  {
    text: "The CLI, self-hosting and the hosted review app at pixelslash.dev are free, and no feature sits behind a paid plan. Paid hosting of the review app is planned, with no date.",
    facts: ["pixelslash/price", "pixelslash/paid-hosting", "pixelslash/hosted-review-app"],
  },
  {
    text: "You can run all of it yourself: the review app in Docker or on your own Cloudflare account, and the CLI from a clone with `bun install`, then `bun run pixelslash`.",
    facts: ["pixelslash/self-host-docker", "pixelslash/self-host-cloudflare", "pixelslash/from-source"],
  },
];

/** The one action the page asks for, and where it goes. */
export const ACTION = { label: "Self-host the review app", href: "/self-host" } as const;

/** The one plan: its title, icon and two bullets. */
export const PLAN = {
  title: "Self-hosted",
  icon: "self-host",
  bullets: [
    {
      text: "Runs in Docker with `docker compose up`, one image and one volume, or on your own Cloudflare account (Workers, D1, R2).",
      facts: ["pixelslash/self-host-docker", "pixelslash/self-host-cloudflare"],
    },
    { text: "No feature sits behind a paid plan.", facts: ["pixelslash/price"] },
  ] satisfies Claim[],
} as const;

/** What the licence allows and forbids, in the callout after the plan. */
export const LICENCE = {
  title: "Licence: Elastic License 2.0",
  bullets: [
    { text: "You may read the source, run it, self-host it and change it.", facts: ["pixelslash/licence"] },
    { text: "You may not offer it to others as a hosted service.", facts: ["pixelslash/licence"] },
  ] satisfies Claim[],
  link: "Read the Elastic License 2.0",
} as const;

/** The line that points to the running costs in the docs. No fact of its own: the docs page carries the numbers. */
export const RUNNING_COSTS = "Running costs are in the docs: [What it costs to run](/pixelslash/docs/what-it-costs)";
