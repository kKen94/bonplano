/**
 * Finds what a city lists under an id. A plan is made of what the city lists: an id that is not there is a mistake of
 * the app, and nobody should see a stop without a name.
 */
export function lookUp<Item>(items: ReadonlyMap<string, Item>, id: string): Item {
  const item = items.get(id);

  if (item === undefined) {
    throw new Error(`The city lists nothing under "${id}".`);
  }

  return item;
}
