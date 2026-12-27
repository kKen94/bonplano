import { SHARE_TOLERANCE, UNSPENT_WEIGHT, USUAL_SHARES, USUAL_SHARES_OF_A_DAY, WORTH_SPENDING } from '../constants.ts';
import type { DayPart } from '../models/day-part.model.ts';
import type { Position } from '../models/position.model.ts';
import type { TripChoices } from '../models/trip-choices.model.ts';
import type { TripOffer } from '../models/trip-offer.model.ts';
import type { TripLimits, TripProblem, TripTerms } from '../models/trip-problem.model.ts';
import type { TripRequest } from '../models/trip-request.model.ts';
import { toCents } from './money.helper.ts';
import { choicesFor } from './trip-choices.helper.ts';

/** The parts of an evening, which the points for the money were chosen for: a stay, a dinner and a night out. */
const PARTS_OF_AN_EVENING = 3;

/** A place at least as good as half of its kind is worth being near. */
const WORTH_BEING_NEAR = 50;

/** Sees what somebody asks for as a trip to put together. */
export function problemFor(offer: TripOffer, request: TripRequest): TripProblem {
  return problemOf(choicesFor(offer, request), tripTermsOf(offer, request));
}

export function tripTermsOf({ rideFare }: TripOffer, { budget, people, spendMore }: TripRequest): TripTerms {
  return {
    people,
    budget: toCents(budget),
    rideFare,
    worthSpending: spendMore ? WORTH_SPENDING.more : WORTH_SPENDING.usually,
  };
}

/** Works out, once, all that does not change while a trip is looked for. */
export function problemOf(choices: TripChoices, terms: TripTerms): TripProblem {
  const parts = choices.days.flatMap(day => day.parts);
  const weight = (choices.nights + parts.length) / PARTS_OF_AN_EVENING;
  const usual = parts.reduce((sum, part) => sum + usualCents(part.choices), usualCents(choices.stays));
  const purse = Math.min(terms.budget, usual * terms.worthSpending);
  const rideCents = terms.people * toCents(terms.rideFare?.amount ?? 0);

  return {
    choices,
    terms,
    rideCents,
    weight,
    purse,
    centWorth: (UNSPENT_WEIGHT * 100 * weight) / Math.max(1, usual),
    dearest: parts.flatMap(part => part.choices).reduce((most, { cents }) => Math.max(most, cents), 0) + 2 * rideCents,
    limits: limitsOf(
      purse,
      choices.nights,
      parts.map(({ part }) => part),
    ),
    middle: centreOf(choices),
  };
}

/** What a choice usually costs, when it is not free: half of them cost less. */
function usualCents(choices: readonly { readonly cents: number }[]): number {
  const paid = choices
    .map(({ cents }) => cents)
    .filter(cents => cents > 0)
    .sort((a, b) => a - b);

  return paid[Math.floor(paid.length / 2)] ?? 0;
}

/** Shares the purse out among the nights and the parts of the days, as people usually do. */
function limitsOf(purse: number, nights: number, asked: readonly DayPart[]): TripLimits {
  const ofNight = USUAL_SHARES.restaurant.stay;
  const ofDay = 1 - ofNight;
  // How many whole days, with their night, the trip is worth.
  const days = nights * ofNight + ofDay * asked.reduce((sum, part) => sum + USUAL_SHARES_OF_A_DAY[part], 0);
  const tolerance = SHARE_TOLERANCE / Math.max(1, days);
  const most = (part: DayPart): number => purse * ((ofDay * USUAL_SHARES_OF_A_DAY[part]) / days + tolerance);

  return {
    stay: purse * nights * (ofNight / days + tolerance),
    parts: {
      breakfast: most('breakfast'),
      morning: most('morning'),
      lunch: most('lunch'),
      afternoon: most('afternoon'),
      dinner: most('dinner'),
      evening: most('evening'),
    },
  };
}

function centreOf({ days }: TripChoices): Position | null {
  const positions = days
    .flatMap(({ parts }) => parts.flatMap(({ choices }) => choices))
    .filter(({ quality }) => quality >= WORTH_BEING_NEAR)
    .map(({ place }) => place.position);
  const mean = (values: readonly number[]): number => values.reduce((sum, value) => sum + value, 0) / values.length;

  return positions.length === 0
    ? null
    : {
        latitude: mean(positions.map(({ latitude }) => latitude)),
        longitude: mean(positions.map(({ longitude }) => longitude)),
      };
}
