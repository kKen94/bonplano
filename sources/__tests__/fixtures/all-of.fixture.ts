/** Reads something that comes a bit at a time, to its end. */
export async function allOf<Item>(items: AsyncIterable<Item>): Promise<Item[]> {
  const all: Item[] = [];

  for await (const item of items) {
    all.push(item);
  }

  return all;
}
