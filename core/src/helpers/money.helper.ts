/** Turns an amount into whole cents: they add up exactly, so a plan that costs all of the budget is not above it. */
export function toCents(amount: number): number {
  return Math.round(amount * 100);
}

export function fromCents(cents: number): number {
  return cents / 100;
}
