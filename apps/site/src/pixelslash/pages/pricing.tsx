import {
  BulletItem,
  BulletList,
  Button,
  Callout,
  Card,
  Display,
  Lead,
  PageHeading,
  SideColumn,
  Stack,
  TextLink,
} from "@slashsuite/ui-react";
import type { ReactNode } from "react";
import { psHref } from "#/pixelslash/paths";
import { ContactLine } from "#/shell/contact-line";
import { LicenceLine } from "#/shell/licence-line";
import { REPO_PUBLIC, REPO_URL } from "#/pixelslash/content/links";
import {
  ACTION,
  CARDS,
  COMMITMENT,
  LEAD,
  LICENCE_BRIEF,
  STATEMENT,
} from "#/pixelslash/content/pricing";

const [PLAN, SELF_HOST] = CARDS;

/**
 * The one plan, read at a glance: what it costs, what it includes and the one action, in one card
 * beside the statement and its lead (under them on a phone), so the whole offer sits in the first
 * screen. The licence brief follows, and the contact line ends the page.
 */
export function PricingPage(): ReactNode {
  return (
    <Stack width="full" gap="lg">
      <SideColumn
        aside={
          <Card
            title={PLAN.title}
            titleStyle="name"
            icon={PLAN.icon}
            size="lg"
            data-testid="pricing-plan"
            footer={
              <Button href={psHref(ACTION.href)} size="lg" data-testid="pricing-action">
                {ACTION.label} <span aria-hidden="true">→</span>
              </Button>
            }
          >
            <BulletList>
              <BulletItem>
                <LicenceLine product={PLAN.body.licence} inline />
              </BulletItem>
              <BulletItem>{SELF_HOST.body.text}</BulletItem>
              <BulletItem>{COMMITMENT.text}</BulletItem>
            </BulletList>
          </Card>
        }
      >
        <Stack gap="sm">
          <PageHeading>
            <Display as="span">{STATEMENT.text}</Display>
          </PageHeading>
          <Lead>{LEAD.text}</Lead>
        </Stack>
      </SideColumn>
      <Callout tone="neutral" title="The licence in brief" data-testid="licence-brief">
        <Stack gap="sm">
          <span data-testid="licence-brief-text">{LICENCE_BRIEF.text}</span>
          {REPO_PUBLIC ? (
            <span>
              <TextLink href={`${REPO_URL}/blob/main/LICENSE`}>Read the licence</TextLink>
            </span>
          ) : null}
        </Stack>
      </Callout>
      <ContactLine />
    </Stack>
  );
}
