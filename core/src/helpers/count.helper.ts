/** Counts how many times each name is there. */
export function countOf(names: readonly string[]): ReadonlyMap<string, number> {
  const times = new Map<string, number>();

  for (const name of names) {
    times.set(name, (times.get(name) ?? 0) + 1);
  }

  return times;
}
