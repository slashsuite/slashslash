/**
 * The commit a deployed page was built from, in the hidden `<meta name="build-commit">` in its head, so
 * anyone can read which commit is live: `curl -s https://slashslash.build/ | grep build-commit`.
 *
 * The build writes UNSTAMPED, so its output is the same for every commit with the same inputs and moon can
 * share it. The Deploy workflow then writes its commit over that with `scripts/stamp-commit.ts`, outside moon.
 */

/** What the meta holds until a deploy stamps it. */
export const UNSTAMPED = "unstamped";

/** A full sha. */
export const BUILD_COMMIT_PATTERN = /^[0-9a-f]{40}$/;

const UNSTAMPED_META = `<meta name="build-commit" content="${UNSTAMPED}"`;

/** A built page with its unstamped meta naming `commit`; throws unless the page has exactly one. */
export function stampCommit(html: string, commit: string): string {
  if (!BUILD_COMMIT_PATTERN.test(commit)) throw new Error(`The commit is "${commit}", not a 40-character hex sha.`);
  const parts = html.split(UNSTAMPED_META);
  if (parts.length !== 2) throw new Error(`Expected one unstamped build-commit meta, found ${parts.length - 1}.`);
  return parts.join(`<meta name="build-commit" content="${commit}"`);
}
