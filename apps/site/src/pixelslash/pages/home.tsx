import { Button, CallToAction, Card, CardGrid, CodeBlock, Lead, Pill, Section, SideColumn, Stack, Step, Steps, Text } from "@slashsuite/ui-react";
import type { ComponentProps, ReactNode } from "react";
import type { Claim } from "#/content/facts";
import { STAGES, STAGE_TONE } from "#/content/stages";
import { PIXELSLASH_SITE_URL } from "#/content/site";
import { STAGE } from "#/pixelslash/content/stage";
import { psHref } from "#/pixelslash/paths";
import { Rich } from "#/shell/rich-text";
import { SECTIONS } from "#/shell/sections";
import { SlashDemo } from "#/pixelslash/demo";
import { CardGridSpan } from "#/stand-ins/card-grid-span";
import { CentredHero, CentredRow } from "#/stand-ins/centred-hero";

/*
 * The PixelSlash home on the Slash shell: the hero (the PixelSlash lockup, the promise, the stage it
 * is at, the way in), the slash demo, then what it does, on the kit's parts.
 */

/** The promise: the page's h1. */
export const PROMISE: Claim = { text: "See what your change did to the page.", facts: ["pixelslash/what-it-is"] };

/** The hero's lead. */
export const LEAD: Claim = {
  text: "PixelSlash compares two versions of a web page and marks each changed region for a person to accept or reject. It runs on your machine; review runs at pixelslash.dev, or on your own Docker or Cloudflare.",
  facts: [
    "pixelslash/what-it-is",
    "pixelslash/local-unless-upload",
    "pixelslash/hosted-review-app",
    "pixelslash/self-host-docker",
    "pixelslash/self-host-cloudflare",
  ],
};

/** How it runs: the section's title and description, one line of the copy split at its sentence break. */
export const HOW_IT_RUNS: { title: string; description: Claim } = {
  title: "Capture, diff, review.",
  description: { text: "Nothing leaves your machine until step three.", facts: ["pixelslash/local-unless-upload", "pixelslash/upload-to-review-app"] },
};

/** How it installs, and how it runs from a clone. */
export const INSTALL: { npm: Claim; clone: Claim } = {
  npm: {
    text: "From npm. The CLI runs on Bun; the Playwright helper runs on Node.",
    facts: ["pixelslash/npm-cli", "pixelslash/npm-playwright-helper"],
  },
  clone: {
    text: "Or run it from a clone with Bun. Comparing two PNGs needs no browser.",
    facts: ["pixelslash/from-source", "pixelslash/compare-two-pngs"],
  },
};

/** The closing band's title. */
export const CLOSING_TITLE: Claim = { text: "Shots go only where you send them", facts: ["pixelslash/local-unless-upload"] };

/** Where a shot goes. */
export const LOCAL_CLAIM: Claim = {
  text: "Shots leave your machine only through `pixelslash upload` or `--upload`, and only to the server you name. If a project names its own AI model, the review app sends it crops of changed regions, never a whole shot.",
  facts: ["pixelslash/local-unless-upload", "pixelslash/server-ai-explanations"],
};

/**
 * What the CLI does, each one a section of PixelSlash's docs. Code style marks a command or a key a reader
 * types (`Rich`).
 */
export const FEATURES: readonly {
  title: string;
  body: Claim;
  href: string;
  icon: NonNullable<ComponentProps<typeof Card>["icon"]>;
}[] = [
  {
    title: "Changed regions, not pixel counts",
    body: {
      text: "Anti-aliasing, faint noise and sub-pixel shifts are told apart from a real change. A block moved 4 px with identical content is one moved region. One Rust diff engine, compiled to WebAssembly, in the CLI and the review app. No JavaScript fallback.",
      facts: ["pixelslash/perceptual-diff", "pixelslash/moved-blocks", "pixelslash/wasm-diff-engine"],
    },
    href: "/how-it-works",
    icon: "diff",
  },
  {
    title: "Shot after the page settles",
    body: {
      text: "Waits for fonts, decoded images, network, two animation frames and an idle main thread. Fails at a timeout; never shoots early. Click, hover, type or advance the paused clock before the shot, so a menu opens the same way each run.",
      facts: ["pixelslash/waits-for-page-to-settle", "pixelslash/capture-actions"],
    },
    href: "/how-it-works",
    icon: "capture",
  },
  {
    title: "Routes, stories, native screens",
    body: {
      text: "A list of paths in one run, or two folders of shots. Every story of a running Storybook 7 or later, read from its index. Android and iOS PNGs from Maestro or any tool, paired with web shots by name and theme.",
      facts: ["pixelslash/many-pages", "pixelslash/storybook-stories", "pixelslash/native-screenshots"],
    },
    href: "/docs/compare-dirs#comparing-two-snapshot-dirs",
    icon: "baseline",
  },
  {
    title: "Pinned renderer, flaky shots named",
    body: {
      text: "`pixelslash capture` shoots inside a pinned container image and records what rendered each shot. Each changed shot is shot again. If the two disagree it is flagged flaky, and `pixelslash flake` names the cause locally.",
      facts: ["pixelslash/pinned-capture-image", "pixelslash/flaky-shot-detection"],
    },
    href: "/docs/capture#snapshot-capture-the-pinned-image",
    icon: "ci",
  },
  {
    title: "A person decides; CI waits",
    body: {
      text: "`j` and `k` move through a build, `a` accepts, `r` rejects. `pixelslash status --wait` holds the CI job until someone has decided. One commit status and one comment per pull request on GitHub.",
      facts: ["pixelslash/review-app-keyboard", "pixelslash/block-ci-on-review", "pixelslash/upload-to-review-app", "pixelslash/github-status-and-comment"],
    },
    href: "/docs/upload#uploading-to-a-server",
    icon: "self-host",
  },
  {
    title: "Your coding agent reviews too",
    body: {
      text: "`pixelslash mcp` is an MCP server. An agent reads builds and changed shots, then accepts or rejects a change.",
      facts: ["pixelslash/mcp-server"],
    },
    href: "/docs/mcp",
    icon: "branch",
  },
  {
    title: "Design system and accessibility, both optional",
    body: {
      text: "Optional: a local vision model (mlx or ollama) checks each shot against your component images. No judge installed means no violations reported. Optional: axe-core lists WCAG A and AA violations new on Branch. The exit code does not change.",
      facts: ["pixelslash/design-system-judge", "pixelslash/accessibility-checks"],
    },
    href: "/docs/judge",
    icon: "review",
  },
];

export const STEPS: readonly { title: string; body: Claim }[] = [
  {
    title: "Capture",
    body: {
      text: "Shoots two running URLs in headless Chromium once fonts, images, network and main thread settle. Or bring two PNGs.",
      facts: ["pixelslash/compare-two-urls", "pixelslash/waits-for-page-to-settle", "pixelslash/compare-two-pngs"],
    },
  },
  {
    title: "Diff",
    body: {
      text: "Perceptual diff. Anti-aliasing and sub-pixel noise drop out; a moved block reports as one move.",
      facts: ["pixelslash/perceptual-diff", "pixelslash/moved-blocks"],
    },
  },
  {
    title: "Review",
    body: { text: "`pixelslash upload` sends the shots to a review app. A person accepts or rejects each change.", facts: ["pixelslash/upload-to-review-app"] },
  },
];

const COMMANDS = [
  "npm i -D @slashsuite/pixelslash",
  "npx @slashsuite/pixelslash --live-png main.png --local-png branch.png --out out",
  "npx @slashsuite/pixelslash install-browser",
] as const;

/** PixelSlash's direction C lockup: its mark and its name. */
function Lockup(): ReactNode {
  const { mark, name } = SECTIONS.pixelslash;
  return (
    <span className="inline-flex items-center gap-2" data-testid="lockup">
      <img src={mark} alt="" width={24} height={24} />
      {name}
    </span>
  );
}

/** The stage PixelSlash is at, as a Pill, and the sentence that says what it means for a user. */
function StageLine(): ReactNode {
  const { label, sentence } = STAGES[STAGE];
  return (
    <p data-testid="stage">
      <Pill tone={STAGE_TONE[STAGE]} dot round>
        {label}
      </Pill>{" "}
      <Text as="span" tone="muted">
        {sentence}
      </Text>
    </p>
  );
}

/** The hero. Its actions are one primary and two boxless links: one leads, and all three fit 390 wide at md. */
function Hero(): ReactNode {
  return (
    <div className="hero-ground">
      <Stack gap="xl">
        <div className="pt-12 md:pt-16">
          <CentredHero overline={<Lockup />} title={PROMISE.text}>
            <StageLine />
            <Lead>{LEAD.text}</Lead>
            <CentredRow data-testid="hero-actions">
              <Button href={psHref("/self-host")} size={{ base: "md", md: "lg" }}>
                Get started
              </Button>
              <Button href={PIXELSLASH_SITE_URL} variant="link" size={{ base: "md", md: "lg" }}>
                Hosted review app
              </Button>
              <Button href={psHref("/docs")} variant="link" size={{ base: "md", md: "lg" }}>
                Docs
              </Button>
            </CentredRow>
          </CentredHero>
        </div>
        <SlashDemo />
      </Stack>
    </div>
  );
}

function HowItRuns(): ReactNode {
  return (
    <Section title={HOW_IT_RUNS.title} description={HOW_IT_RUNS.description.text}>
      <Steps size="lg">
        {STEPS.map((step) => (
          <Step key={step.title} title={step.title}>
            <Rich text={step.body.text} />
          </Step>
        ))}
      </Steps>
    </Section>
  );
}

/** The feature cards that span two columns, by index, and the breakpoint each spans from. */
const SPANS = new Map([
  [0, "sm"],
  [FEATURES.length - 1, "lg"],
] as const);

/**
 * The feature cards, two columns from sm and three from lg. Seven fill no even grid, so the first spans two
 * from sm and the last from lg (`CardGridSpan`): at lg a wide card and a narrow one, three, then a narrow one
 * and a wide one; at sm the first alone, then pairs.
 */
function Features(): ReactNode {
  const cards = FEATURES.map((feature, index) => (
    <CardGridSpan key={feature.title} from={SPANS.get(index)}>
      <Card href={psHref(feature.href)} icon={feature.icon} size="lg" title={feature.title} titleStyle="name">
        <Rich text={feature.body.text} />
      </Card>
    </CardGridSpan>
  ));
  return (
    <Section title="What it does">
      <CardGrid columns={3} data-testid="feature-grid">
        {cards}
      </CardGrid>
    </Section>
  );
}

function Install(): ReactNode {
  const about = (
    <Stack gap="sm">
      <Text>
        <Rich text={INSTALL.npm.text} />
      </Text>
      <Text>
        <Rich text={INSTALL.clone.text} />
      </Text>
    </Stack>
  );
  return (
    <Section title="Install it from npm">
      <SideColumn side="start" asideWidth="third" aside={about}>
        <CodeBlock label="bash" language="bash" lines={[...COMMANDS]} overflow="wrap" copy />
      </SideColumn>
    </Section>
  );
}

/** The page's closing band: where a shot goes, and the two ways on. It spans the column, centred. */
function Local(): ReactNode {
  return (
    <CallToAction
      title={CLOSING_TITLE.text}
      description={<Rich text={LOCAL_CLAIM.text} />}
      actions={
        <>
          <Button href={psHref("/how-it-works")}>How it works</Button>
          <Button href={psHref("/security")} variant="outline">
            Security
          </Button>
        </>
      }
    />
  );
}

export function PixelSlashHome(): ReactNode {
  return (
    <>
      <Hero />
      <div className="py-16">
        <Stack gap="xl">
          <HowItRuns />
          <Features />
          <Install />
          <Local />
        </Stack>
      </div>
    </>
  );
}
