/** Tells whether two names are the same, whatever their capitals, accents and punctuation are. */
export function isSameName(one: string, other: string): boolean {
  return letters(one) === letters(other);
}

function letters(name: string): string {
  return name
    .normalize('NFKD')
    .replaceAll(/\p{Mark}/gu, '')
    .toLowerCase()
    .replaceAll(/[^\p{Letter}\p{Number}]+/gu, ' ')
    .trim();
}
