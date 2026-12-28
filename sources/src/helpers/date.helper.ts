/** The day it is in a place, as "2026-12-27": at eleven in the evening in New York it is already tomorrow in Rome. */
export function dayIn(timeZone: string, now: Date): string {
  // Sweden writes its dates the way the ISO does.
  return new Intl.DateTimeFormat('sv-SE', { timeZone, dateStyle: 'short' }).format(now);
}
