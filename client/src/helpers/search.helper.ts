import {
  type EveningRequest,
  type TripRequest,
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
import { asTrip, partsLeftOut } from '@/helpers/evening-as-trip.helper';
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
  const request = toEveningRequest(question, files, offer);
  const missing = partsLeftOut(question, request);
  let search = SEARCH_BEGINS;
  let best = null;

  if (request.parts.length === 0) {
    // There is nothing of what they ask, at any price.
    yield { ...search, done: true };
    return;
  }

  for (const plan of proposeEvenings(offer, request)) {
    best ??= plan;
    search = { ...search, plans: [...search.plans, asTrip(plan, date, missing)] };
    yield search;
  }

  if (best === null) {
    const leastFor = (asked: EveningRequest): number | null => smallestBudget(offer, asked);

    yield { ...search, done: true, least: leastFor(request), room: wouldRoomDo(request, leastFor) };
    return;
  }

  const earlier = suggestEarlierDinner(offer, request, best);
  const bigger = suggestBiggerBudget(offer, request, best);

  yield {
    ...search,
    done: true,
    bigger: bigger && { budget: bigger.budget, plan: asTrip(bigger.plan, date, missing) },
    earlier: earlier && {
      eventId: earlier.event.id,
      eventAt: earlier.event.time.from,
      dinnerAt: earlier.start,
      sooner: request.start - earlier.start,
    },
  };
}

function* searchTrips(question: Question, { files }: CityData): Generator<Search, void> {
  const request = toTripRequest(question, files);
  const offer = tripOffer(
    files,
    request.days.map(({ date }) => date),
  );
  let search = SEARCH_BEGINS;

  if (!request.stay && request.days.every(({ parts }) => parts.length === 0)) {
    // Today is over for what they ask, or it is only a bed and there are none.
    yield { ...search, done: true };
    return;
  }

  for (const plan of proposeTrips(offer, request)) {
    search = { ...search, plans: [...search.plans, plan] };
    yield search;
  }

  const [best] = search.plans;

  if (best === undefined) {
    const leastFor = (asked: TripRequest): number | null => smallestTripBudget(offer, asked);
    const nights = nightsThatFit(offer, request);

    yield { ...search, done: true, least: leastFor(request), nights, room: wouldRoomDo(request, leastFor) };
    return;
  }

  yield { ...search, done: true, bigger: suggestBiggerTripBudget(offer, request, best) };
}

/** Tells whether the money would do in the home of somebody else. It is up to them: the app only says so. */
function wouldRoomDo<Request extends Pick<EveningRequest, 'budget' | 'stayKinds'>>(
  request: Request,
  leastFor: (request: Request) => number | null,
): boolean {
  const least = leastFor({ ...request, stayKinds: [...request.stayKinds, 'room'] });

  return least !== null && least <= request.budget;
}
