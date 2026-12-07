// Stands in for @slashsuite/ui-react Hero centred and Cluster justify="center". The kit's own centred Hero
// keeps 40px clear on each side of the title, which costs a phone's title a line, and does not centre a
// capped paragraph. CentredHero centres the Hero's column and its text on one centre line; CentredRow
// centres a row of actions under it. Layout only: the Hero, its glow and every colour are the kit's.
import { Hero } from "@slashsuite/ui-react";
import type { ComponentProps, ReactNode } from "react";

/**
 * The kit keeps 40px clear at the end of the hero's header for its pause control, and caps a paragraph's
 * width at the column's start edge; either pulls the words left of the buttons. The same 40px is split over
 * both sides, so no title wraps sooner, and a capped paragraph sits in the middle.
 */
export function CentredHero(props: ComponentProps<typeof Hero>): ReactNode {
  return (
    <div className="mx-auto flex max-w-3xl justify-center text-center [&_header]:px-5 [&_header~p]:mx-auto">
      <Hero {...props} />
    </div>
  );
}

/** A row of items centred on the line, wrapping on a phone, the kit's sm gap apart. */
export function CentredRow({ children, ...rest }: { children: ReactNode; "data-testid"?: string }): ReactNode {
  return (
    <div {...rest} className="flex flex-wrap items-center justify-center gap-3">
      {children}
    </div>
  );
}
