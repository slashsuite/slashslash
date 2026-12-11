import { BulletItem, BulletList, Button, Callout, Card, Display, Lead, PageHeading, SideColumn, Stack, TextLink } from "@slashsuite/ui-react";
import type { ReactNode } from "react";
import { psHref } from "#/pixelslash/paths";
import { ContactLine } from "#/shell/contact-line";
import { Rich } from "#/shell/rich-text";
import { REPO_PUBLIC, REPO_URL } from "#/pixelslash/content/links";
import { ACTION, LEAD, LICENCE, PLAN, RUNNING_COSTS, STATEMENT } from "#/pixelslash/content/pricing";

/**
 * The one plan, read at a glance: where it runs, that no feature sits behind a paid plan, and the one
 * action, in one card beside the statement and its lead (under them on a phone), so the whole offer sits
 * in the first screen. The licence callout follows, then the line to the running costs, and the contact
 * line ends the page.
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
              {PLAN.bullets.map((bullet) => (
                <BulletItem key={bullet.text}>
                  <Rich text={bullet.text} />
                </BulletItem>
              ))}
            </BulletList>
          </Card>
        }
      >
        <Stack gap="sm">
          <PageHeading>
            <Display as="span">{STATEMENT.text}</Display>
          </PageHeading>
          {LEAD.map((paragraph) => (
            <Lead key={paragraph.text}>
              <Rich text={paragraph.text} />
            </Lead>
          ))}
        </Stack>
      </SideColumn>
      <Callout tone="neutral" title={LICENCE.title} data-testid="licence-brief">
        <Stack gap="sm">
          <BulletList>
            {LICENCE.bullets.map((bullet) => (
              <BulletItem key={bullet.text}>{bullet.text}</BulletItem>
            ))}
          </BulletList>
          {REPO_PUBLIC ? (
            <span>
              <TextLink href={`${REPO_URL}/blob/main/LICENSE`}>{LICENCE.link}</TextLink>
            </span>
          ) : null}
        </Stack>
      </Callout>
      <p data-testid="running-costs">
        <Rich text={RUNNING_COSTS} />
      </p>
      <ContactLine />
    </Stack>
  );
}
