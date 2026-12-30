/**
 * Does something with each item ahead of whoever uses the results, which come in the order of the items.
 *
 * @param items what to work on. They are taken only when there is room for one more.
 * @param many how many are worked on, or wait to be used, at the same time.
 */
export async function* ahead<Item, Result>(
  items: Iterable<Item> | AsyncIterable<Item>,
  many: number,
  work: (item: Item) => Promise<Result>,
): AsyncGenerator<Result> {
  const begun: Promise<Result>[] = [];

  for await (const item of items) {
    if (begun.length === many) {
      yield* begun.splice(0, 1);
    }

    const result = work(item);

    // When one before it goes wrong nobody waits for this one any more: that is not a second problem.
    result.catch(() => undefined);
    begun.push(result);
  }

  yield* begun;
}
