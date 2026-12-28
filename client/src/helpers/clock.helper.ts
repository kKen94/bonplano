import { CLOCK_BEAT, MINUTE, SHOWN_EVERY } from '@/constants/clock';
import type { Now } from '@/models/now.model';

/**
 * Tells what day and time it is in a city, wherever the phone is.
 *
 * @param timeZone the city's, as "Europe/Rome", or undefined for the phone's own.
 * @param moment in milliseconds, as `Date.now()` gives it.
 */
export function nowIn(timeZone: string | undefined, moment: number): Now {
  // Swedish writes it as "2026-12-27 20:30", so the numbers come in this order.
  const numbers = new Intl.DateTimeFormat('sv-SE', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
    .format(moment)
    .replace(/\D/g, '');

  return {
    date: [numbers.slice(0, 4), numbers.slice(4, 6), numbers.slice(6, 8)].join('-'),
    minutes: Number(numbers.slice(8, 10)) * 60 + Number(numbers.slice(10)),
  };
}

/**
 * Writes a time of the day, over 24 hours as tickets and timetables do.
 *
 * @param minutes after midnight: an evening goes on after 1440, and 1470 is half past midnight.
 */
export function formatTime(minutes: number): string {
  const inTheDay = minutes % 1440;

  return [Math.floor(inTheDay / 60), inTheDay % 60].map(number => String(number).padStart(2, '0')).join(':');
}

/** The next five minutes: nobody has a drink at 21:43. An event starts at a time like this already. */
export function roundTime(minutes: number): number {
  return Math.ceil(minutes / SHOWN_EVERY) * SHOWN_EVERY;
}

/** Reads a time as `formatTime` writes it. Null when it is not one. */
export function readTime(text: string): number | null {
  const [, hours, minutes] = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(text) ?? [];

  return hours === undefined ? null : Number(hours) * 60 + Number(minutes);
}

/** The moment, to the minute: it stays the same until the next one. */
export function thisMinute(): number {
  return Math.floor(Date.now() / MINUTE) * MINUTE;
}

/** Follows the clock, often enough for a new minute to be seen soon. */
export function followClock(listener: () => void): () => void {
  const timer = setInterval(listener, CLOCK_BEAT);

  return () => {
    clearInterval(timer);
  };
}
