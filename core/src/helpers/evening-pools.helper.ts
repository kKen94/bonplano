import {
  BAR_MINUTES,
  DINNER_MINUTES,
  NO_CHOICE,
  NO_NIGHT_OUT,
  PASSING_BONUS,
  SECOND_STOP_BONUS,
} from '../constants.ts';
import type { EveningOffer } from '../models/evening-offer.model.ts';
import type { EveningStop } from '../models/evening-plan.model.ts';
import type { Candidate, EveningPools, NightOut, UsualCosts } from '../models/evening-pools.model.ts';
import type { EveningRequest } from '../models/evening-request.model.ts';
import type { Bar, Dinner, CityEvent, Stay } from '../models/place.model.ts';
import { isBedFor } from './bed.helper.ts';
import { chanceOfBeingOpen, expectedQuality, isOpenFor, isWorthATry } from './opening.helper.ts';
import { placeCosts, totalCents } from './place-cost.helper.ts';
import { usualCents } from './purse.helper.ts';
import { isLiked } from './taste.helper.ts';

/**
 * Collects what an evening can be made of.
 *
 * @param offer what the city offers.
 * @param request what somebody asks for: what they do not like, or cannot use, is left out.
 * @returns the choices for each part, the best first. A part that is left out has one choice, which is nothing.
 */
export function buildPools(offer: EveningOffer, request: EveningRequest): EveningPools {
  const { parts } = request;
  const choices = {
    stays: parts.includes('stay') ? stays(offer, request) : [{ choice: null, ...NO_CHOICE }],
    dinners: parts.includes('dinner') ? dinners(offer, request) : [{ choice: null, ...NO_CHOICE }],
    nightsOut: parts.includes('night-out') ? nightsOut(offer, request) : NO_NIGHT_OUT,
  };

  return { ...choices, usual: usualCosts(choices) };
}

/** The choices for the same evening, if they had not asked for something to do besides dinner. */
export function withoutNightOut({ usual, ...pools }: EveningPools): EveningPools {
  return { ...pools, nightsOut: NO_NIGHT_OUT, usual: { evening: usual.evening - usual.nightOut, nightOut: 0 } };
}

function usualCosts({ dinners, nightsOut, stays }: Omit<EveningPools, 'usual'>): UsualCosts {
  // An event and a drink together are two nights out in one.
  const nightOut = usualCents(nightsOut.filter(({ choice: { event, bar } }) => event === null || bar === null));

  return { evening: usualCents(stays) + usualCents(dinners) + nightOut, nightOut };
}

/** Puts the candidates in the order the search needs: the highest rank first. */
export function byRank(a: Candidate<unknown>, b: Candidate<unknown>): number {
  return b.rank - a.rank;
}

function stays(offer: EveningOffer, request: EveningRequest): Candidate<Stay>[] {
  return offer.stays
    .filter(stay => isBedFor(stay, request))
    .map(stay => candidate(stay, request.people, stay.quality))
    .sort(byRank);
}

function dinners(offer: EveningOffer, { dinnerKinds, people, start, without }: EveningRequest): Candidate<Dinner>[] {
  const kinds = [...new Set(offer.dinners.map(({ kind }) => kind))].filter(kind => isLiked([kind], dinnerKinds));

  return kinds
    .flatMap(kind => {
      const visit = { from: start, to: start + DINNER_MINUTES[kind] };
      const places = offer.dinners.filter(dinner => dinner.kind === kind);
      const chance = chanceOfBeingOpen(visit, places);

      return places
        .filter(({ id, open }) => !without.includes(id) && isWorthATry(open, chance))
        .filter(({ open }) => open === null || isOpenFor(visit, open))
        .map(dinner => candidate(dinner, people, expectedQuality(dinner, chance)));
    })
    .sort(byRank);
}

function nightsOut(offer: EveningOffer, request: EveningRequest): Candidate<NightOut>[] {
  const { barCategories, eventCategories, parts, people, start, without } = request;
  // When the drink starts depends on the rest of the evening. Right after a dinner is as good a guess as any.
  const from = start + (parts.includes('dinner') ? DINNER_MINUTES.restaurant : 0);
  const chance = chanceOfBeingOpen({ from, to: from + BAR_MINUTES.most }, offer.bars);
  const bars = offer.bars
    .filter(({ categories, id }) => !without.includes(id) && isLiked(categories, barCategories))
    .filter(({ open }) => isWorthATry(open, chance))
    .map(bar => candidate(bar, people, expectedQuality(bar, chance)));
  const events = offer.events
    .filter(({ categories, id }) => !without.includes(id) && isLiked(categories, eventCategories))
    .map(event => candidate(event, people, event.quality + PASSING_BONUS));

  return [
    ...events.map(event => ({ ...event, choice: { event: event.choice, bar: null } })),
    ...bars.map(bar => ({ ...bar, choice: { event: null, bar: bar.choice } })),
    ...events.flatMap(event => bars.map(bar => together(event, bar))),
  ].sort(byRank);
}

/** An event and a drink are as good as the better of the two, and a little better when the other one is good too. */
function together(event: Candidate<CityEvent>, bar: Candidate<Bar>): Candidate<NightOut> {
  const quality =
    Math.max(event.quality, bar.quality) + (SECOND_STOP_BONUS * Math.min(event.quality, bar.quality)) / 100;

  return { choice: { event: event.choice, bar: bar.choice }, cents: event.cents + bar.cents, quality, rank: quality };
}

function candidate<Place extends Stay | EveningStop>(place: Place, people: number, quality: number): Candidate<Place> {
  return { choice: place, cents: totalCents(placeCosts(place, people)), quality, rank: quality };
}
