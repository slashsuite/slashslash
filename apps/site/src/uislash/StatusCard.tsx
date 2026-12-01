import { BulletItem, BulletList, Card, MetaList, Pill, Stack, Text, TextLink } from "@slashsuite/ui-react";
import type { ReactNode } from "react";

const STATUS = {
  available: { label: "Available", tone: "positive" },
  "coming-soon": { label: "Coming soon", tone: "warn" },
} as const;

const NO_ITEMS: readonly string[] = [];

/** A card titled with a status pill, an optional summary, a bulleted list and optional links. */
export function StatusCard({
  title,
  status,
  summary,
  items = NO_ITEMS,
  links,
}: {
  title: string;
  status: keyof typeof STATUS;
  summary?: string | undefined;
  items?: readonly string[] | undefined;
  links?: { label: string; href: string }[] | undefined;
}): ReactNode {
  const { label, tone } = STATUS[status];
  return (
    <Card title={title} status={<Pill tone={tone}>{label}</Pill>}>
      <Stack gap="sm">
        {summary && <Text>{summary}</Text>}
        {items.length > 0 && (
          <BulletList>
            {items.map((item) => (
              <BulletItem key={item}>{item}</BulletItem>
            ))}
          </BulletList>
        )}
        {links && links.length > 0 && (
          <MetaList separator="none">
            {links.map((link) => (
              <TextLink key={link.href} href={link.href}>
                {link.label}
              </TextLink>
            ))}
          </MetaList>
        )}
      </Stack>
    </Card>
  );
}
