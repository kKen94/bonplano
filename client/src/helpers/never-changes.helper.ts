/** Follows something that never changes: there is nothing to listen to, and nothing to stop. */
export function neverChanges(): () => void {
  return () => undefined;
}
