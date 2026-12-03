import { AppShell, AppShellBrand, Caption, Cluster, ColourSchemeToggle, TextLink, type AppShellNavGroup } from "@slashsuite/ui-react";
import type { ReactNode } from "react";
import { licenceOf } from "#/content/facts";
import { PRODUCTS } from "#/content/products";
import { SELF_HOST_REPO_URL, SITE_NAME } from "#/content/site";
import { LANDING_HEADLINE } from "#/content/story";
import { TRADEMARK } from "#/pixelslash/content/trademark";
import { FooterColumns } from "#/stand-ins/footer-columns";
import { SECTIONS, TOOL_KEYS, isSectionKey, markFor, type SectionKey } from "#/shell/sections";

/** The groups in the rail: the suite's own pages first, then each tool's in pipeline order. */
const GROUP_KEYS = ["suite", ...TOOL_KEYS] as const satisfies readonly SectionKey[];

/** A mark beside a name: decoration, so the name alone is read out. */
function Marked({ mark, children }: { mark: string; children: ReactNode }): ReactNode {
  return (
    <Cluster as="span" gap="xs" wrap={false}>
      <img src={mark} alt="" width={16} height={16} />
      {children}
    </Cluster>
  );
}

/** The suite's lockup: its mark and its name, one link home. */
function Lockup(): ReactNode {
  return <AppShellBrand href="/" logo={<img src={SECTIONS.suite.mark} alt="" width={24} height={24} />} label={SITE_NAME} />;
}

/** Every product with its mark: a tool with a page links there, a planned one says so, any other is named only. */
function productItems(): ReactNode[] {
  return PRODUCTS.map((product) => {
    const key = product.name.toLowerCase();
    const home = isSectionKey(key) ? SECTIONS[key].home : product.page;
    const name = (
      <Marked key={product.name} mark={markFor(product.name)}>
        {product.name}
      </Marked>
    );
    if (product.stage === "planned")
      return (
        <Cluster key={product.name} as="span" gap="xs">
          {name}
          <Caption as="span">Planned</Caption>
        </Cluster>
      );
    if (home === undefined) return name;
    return (
      <TextLink key={product.name} href={home}>
        {name}
      </TextLink>
    );
  });
}

/** Each licence with the tools under it, in PRODUCTS order, in each tool's facts file's words. */
function licenceItems(): ReactNode[] {
  const byLicence = new Map<string, string[]>();
  for (const { name, facts } of PRODUCTS) {
    if (facts === undefined) continue;
    const licence = licenceOf(facts);
    byLicence.set(licence, [...(byLicence.get(licence) ?? []), name]);
  }
  return [...byLicence].map(([licence, names]) => (
    <span key={licence} data-licence={licence}>
      {`${licence}: ${names.join(", ")}`}
    </span>
  ));
}

function Footer(): ReactNode {
  return (
    <FooterColumns
      lead={
        <>
          <Lockup />
          <Caption>{LANDING_HEADLINE}.</Caption>
        </>
      }
      columns={[
        { title: "Products", items: productItems() },
        {
          title: "Docs and code",
          items: [
            <TextLink key="/how-it-works" href="/how-it-works">
              How it works
            </TextLink>,
            <TextLink key="/developers" href="/developers">
              For developers
            </TextLink>,
            <TextLink key="/pixelslash/docs" href="/pixelslash/docs">
              PixelSlash docs
            </TextLink>,
            <TextLink key="/uislash" href="/uislash">
              UISlash docs
            </TextLink>,
            <TextLink key="self-host" href={SELF_HOST_REPO_URL} external>
              Self-host image
            </TextLink>,
            <TextLink key="github" href="https://github.com/slashsuite" external>
              Source on GitHub
            </TextLink>,
          ],
        },
        {
          title: "Licence",
          items: [
            ...licenceItems(),
            <Caption key="trademark" as="span">
              {TRADEMARK}
            </Caption>,
          ],
        },
      ]}
    />
  );
}

/**
 * The one shell every Slash page sits in. The top bar holds the suite's lockup home, the page's own
 * controls and the theme toggle. The suite and each tool, with its pages, are groups in the kit's
 * sidenav: a rail left of the page from lg, and in the Menu below it. The page's group is open and its
 * page marked current; every other group opens from its summary. Rendered to static HTML that works
 * with no script: the groups are native details, and the theme toggle is wired by the layout's inline
 * script, so the shell hydrates nothing.
 */
export function SlashShell({
  section,
  path,
  controls,
  children,
}: {
  section: SectionKey;
  /** The page's own path, to mark its entry in the rail current. */
  path: string;
  /** Optional extra header controls placed before the colour scheme toggle (e.g. SiteSearch on /uislash). */
  controls?: ReactNode;
  children: ReactNode;
}): ReactNode {
  const current = SECTIONS[section];
  const light = current.day;
  const dark = current.night;
  const sidenav: AppShellNavGroup[] = GROUP_KEYS.map((key) => {
    const group = SECTIONS[key];
    return {
      label: group.name,
      mark: <img src={group.mark} alt="" width={16} height={16} />,
      current: key === section,
      items: group.pages.map((page) => {
        const item = {
          label: page.label,
          href: page.href,
          // Current only in the page's own group: on its own page and, but for the section's home, on the pages under it (each docs page under Docs).
          selected:
            key === section && (page.href === path || (page.href !== group.home && path.startsWith(`${page.href}/`))),
        };
        return "external" in page ? Object.assign(item, { external: true }) : item;
      }),
    };
  });
  const toggle = <ColourSchemeToggle schemes={{ light, dark }} size="sm" data-scheme-toggle="" />;
  return (
    <AppShell
      brand={<Lockup />}
      sidenav={sidenav}
      controls={
        controls !== undefined ? (
          <Cluster as="span" gap="xs" wrap={false}>
            {controls}
            {toggle}
          </Cluster>
        ) : (
          toggle
        )
      }
      footer={<Footer />}
      bleed="full"
    >
      {children}
    </AppShell>
  );
}
