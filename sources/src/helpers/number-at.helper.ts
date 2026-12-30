/** Reads a number of a list. Beyond its end there is none, which is not a zero: what is counted with it is none too. */
export function numberAt(numbers: ArrayLike<number>, index: number): number {
  return numbers[index] ?? NaN;
}
