/**
 * Does something with each item, some at a time: whoever is asked is not asked everything at once. When one goes wrong,
 * the ones that nobody has begun are left.
 *
 * @returns what came of each item, in their order.
 */
export async function inLanes<Item, Result>(
  items: readonly Item[],
  lanes: number,
  work: (item: Item) => Promise<Result>,
): Promise<readonly Result[]> {
  const results: Result[] = [];
  const rest = eachOf(items);

  await Promise.all(
    Array.from({ length: lanes }, async () => {
      for (const [index, item] of rest) {
        results[index] = await work(item);
      }
    }),
  );

  return results;
}

/**
 * The lanes share it, and each takes the next item as soon as it is free. A loop that breaks closes it for the others too,
 * which the entries of an array do not do.
 */
function* eachOf<Item>(items: readonly Item[]): Generator<[number, Item]> {
  yield* items.entries();
}
