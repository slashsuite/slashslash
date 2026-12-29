export function normalizeExitCode(exitCode: number | null): number {
  return exitCode ?? 1;
}
