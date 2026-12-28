/**
 * @param amounts at least one number.
 * @returns the one in the middle, or halfway between the two that are.
 */
export function median(amounts: readonly number[]): number {
  const sorted = [...amounts].sort((a, b) => a - b);
  const middle = sorted.slice(Math.ceil(sorted.length / 2) - 1, Math.floor(sorted.length / 2) + 1);

  return middle.reduce((sum, amount) => sum + amount, 0) / middle.length;
}

/** Rounds to the nearest half: an amount that was worked out has no cents to be right about. */
export function toHalves(amount: number): number {
  return Math.round(amount * 2) / 2;
}
