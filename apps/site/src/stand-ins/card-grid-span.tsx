// Stands in for @slashsuite/ui-react CardGrid (a cell spanning two columns): the kit's CardGrid spans a
// cell across one column or, with CardGridRow, the whole row, never two. CardGridSpan makes the card it
// holds two columns wide from the breakpoint `from` names, and one cell below it, so on a phone the cards
// read as a plain list. Layout only: the card and the grid are the kit's.
import type { ReactNode } from "react";

const SPAN = { sm: "grid sm:col-span-2", lg: "grid lg:col-span-2" } as const;

export function CardGridSpan({ from, children }: { from: keyof typeof SPAN | undefined; children: ReactNode }): ReactNode {
  return <div className={from ? SPAN[from] : "grid"}>{children}</div>;
}
