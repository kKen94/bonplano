/** Tells whether a place is of a kind somebody feels like. Who has not said anything likes everything. */
export function isLiked(categories: readonly string[], liked: readonly string[]): boolean {
  return liked.length === 0 || categories.some(category => liked.includes(category));
}
