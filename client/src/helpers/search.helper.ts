import {
  eveningOffer,
  nightsThatFit,
  proposeEvenings,
  proposeTrips,
  smallestBudget,
  smallestTripBudget,
  suggestBiggerBudget,
  suggestBiggerTripBudget,
  suggestEarlierDinner,
  tripOffer,
} from 'core';
import { SEARCH_BEGINS } from '@/constants/search';
import { asTrip } from '@/helpers/evening-as-trip.helper';
import { toEveningRequest, toTripRequest } from '@/helpers/request.helper';
import type { CityData } from '@/models/city-data.model';
import type { Question } from '@/models/question.model';
import type { Search } from '@/models/search.model';

/**
 * Looks for what somebody asks, one piece at a time: first the best proposal, then up to four more, then what would be
 * worth changing in the question.
 *
 * @param question what they ask.
 * @param data the city.
 * @returns everything found so far, every time there is something more.
 */
export function searchFor(question: Question, data: CityData): Generator<Search, void> {
  return question.length === 'evening' ? searchEvenings(question, data) : searchTrips(question, data);
}

function* searchEvenings(question: Question, { files }: CityData): Generator<Search, void> {
  const { date } = question;
  const offer = eveningOffer(files, date);
  const request = toEveningRequest(question, files.city);
  let search = SEARCH_BEGINS;
  let best = null;

  for (const plan of proposeEvenings(offer, request)) {
    best ??= plan;
    search = { ...search, plans: [...search.plans, asTrip(plan, date)] };
    yield search;
  }

  if (best === null) {
    yield { ...search, done: true, least: smallestBudget(offer, request) };
    return;
  }

  const earlier = suggestEarlierDinner(offer, request, best);
  const bigger = suggestBiggerBudget(offer, request, best);

  yield {
    ...search,
    done: true,
    bigger: bigger && { budget: bigger.budget, plan: asTrip(bigger.plan, date) },
    earlier: earlier && {
      eventId: earlier.event.id,
      eventAt: earlier.event.time.from,
      dinnerAt: earlier.start,
      sooner: request.start - earlier.start,
    },
  };
}

function* searchTrips(question: Question, { files }: CityData): Generator<Search, void> {
  const request = toTripRequest(question, files.city);
  const offer = tripOffer(
    files,
    request.days.map(({ date }) => date),
  );
  let search = SEARCH_BEGINS;

  if (!request.stay && request.days.every(({ parts }) => parts.length === 0)) {
    // Today is over, for what they ask.
    yield { ...search, done: true };
    return;
  }

  for (const plan of proposeTrips(offer, request)) {
    search = { ...search, plans: [...search.plans, plan] };
    yield search;
  }

  const [best] = search.plans;

  yield best === undefined
    ? { ...search, done: true, least: smallestTripBudget(offer, request), nights: nightsThatFit(offer, request) }
    : { ...search, done: true, bigger: suggestBiggerTripBudget(offer, request, best) };
}
