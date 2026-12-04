# Glossary

The words the site, its code and its docs use, each with the one meaning it has here.

## The site

**Slash shell**:
The header, sidebar and footer every page sits in (`apps/site/src/shell/`).

**Sidebar**:
The shell's list of the suite pages and each product with its own pages: a rail beside the page on a
wide screen, and the Menu on a phone. It replaced the tool switcher.

**Section**:
The part of the site a page belongs to: the suite or one product.

**Tool home**:
A product's own landing page, such as `/flakeslash`.

**Status label**:
The stage badge each product shows.

**Stage**:
How settled a product is: Alpha, Beta, Release candidate, Stable or Planned, each with the one sentence
that says what it means for a user (`apps/site/src/content/stages.ts`).

## Where the words come from

**Approved copy**:
The words on the site, agreed before they are built (`docs/copy/` and `apps/site/src/content/`). The
tests hold the built pages to them.

**Persona**:
A reader the copy is written for and checked against (`docs/personas/`).

**Facts file**:
A product's `FACTS.md`, in that product's repository: what it does today, what is planned, its licence
and where it runs, each fact a line with an id.

**Claim**:
A statement about a product on the site: its words and the ids of the facts that back it. The tests
fail on a claim no fact backs.

**Pin**:
The commit of another repository the build reads from: `pixelslash.sha`, `facts.sha.json` and
`uislash.sha.json` in `apps/site/`. A bot workflow moves the first two.
