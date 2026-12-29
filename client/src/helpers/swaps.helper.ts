import { type TripPlan, eveningOffer, swapPlace, swapStay, swapStop, tripOffer } from 'core';
import { MOST_SWAPS } from '@/constants/question';
import { asEvening, asTrip, partsLeftOut } from '@/helpers/evening-as-trip.helper';
import { daysOf, toEveningRequest, toTripRequest } from '@/helpers/request.helper';
import type { CityData } from '@/models/city-data.model';
import type { Question } from '@/models/question.model';
import type { Swap } from '@/models/swap.model';

/**
 * Finds what could take the place of a stop, or of the stay.
 *
 * @param question what somebody asks.
 * @param data the city.
 * @param plan the plan they are looking at.
 * @param stop what to change: its day, or null for the stay, and its id.
 * @returns the same plan once for each place that could be there instead, the best first.
 */
export function swapsFor(
  question: Question,
  { files }: CityData,
  plan: TripPlan,
  { date, from }: Omit<Swap, 'to'>,
): TripPlan[] {
  if (question.length === 'evening') {
    const offer = eveningOffer(files, question.date);
    const request = toEveningRequest(question, files, offer);
    const missing = partsLeftOut(question, request);

    return swapPlace(offer, request, asEvening(plan), from).map(evening => asTrip(evening, question.date, missing));
  }

  const offer = tripOffer(files, daysOf(question));
  const request = toTripRequest(question, files);

  return date === null ? swapStay(offer, request, plan) : swapStop(offer, request, plan, date, from);
}

/** What is in a plan on a day, or where one sleeps when there is no day. */
export function idsIn({ days, stay }: TripPlan, date: string | null): string[] {
  return date === null
    ? [stay?.id ?? '']
    : days.filter(day => day.date === date).flatMap(({ stops }) => stops.map(({ place }) => place.id));
}

/** Makes in a plan the changes that somebody made. One that is not possible any more is left out. */
export function withSwaps(question: Question, data: CityData, plan: TripPlan, swaps: readonly Swap[]): TripPlan {
  return swaps.reduce(
    (now, swap) => swapsFor(question, data, now, swap).find(next => idsIn(next, swap.date).includes(swap.to)) ?? now,
    plan,
  );
}

/** Reads the changes from the address of a page: "2026-12-27.old.new,stay.old.new". */
export function readSwaps(text: string): Swap[] {
  return text
    .split(',')
    .filter(swap => /^(\d{4}-\d\d-\d\d|stay)\.[a-z0-9-]+\.[a-z0-9-]+$/.test(swap))
    .slice(0, MOST_SWAPS)
    .map(swap => {
      const [when, from, to] = swap.split('.') as [string, string, string];

      return { date: when === 'stay' ? null : when, from, to };
    });
}

export function writeSwaps(swaps: readonly Swap[]): string {
  return swaps.map(({ date, from, to }) => [date ?? 'stay', from, to].join('.')).join();
}
