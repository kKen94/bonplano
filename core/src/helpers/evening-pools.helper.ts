import { BAR_MINUTES, DINNER_MINUTES, ONE_NIGHT_BONUS, SECOND_STOP_BONUS } from '../constants.ts';
import type { EveningOffer } from '../models/evening-offer.model.ts';
import type { Bar, Dinner, EveningEvent, Stay } from '../models/evening-place.model.ts';
import type { EveningStop } from '../models/evening-plan.model.ts';
import type { Candidate, EveningPools, NightOut } from '../models/evening-pools.model.ts';
import type { EveningRequest } from '../models/evening-request.model.ts';
import { placeCosts, totalCents } from './evening-cost.helper.ts';
import { chanceOfBeingOpen, isOpenFor } from './opening.helper.ts';

const NOTHING = { cents: 0, quality: 0, rank: 0 } as const;

/**
 * Collects what an evening can be made of.
 *
 * @param offer what the city offers.
 * @param request what somebody asks for: what they do not like, or cannot use, is left out.
 * @returns the choices for each part, the best first. A part that is left out has one choice, which is nothing.
 */
export function buildPools(offer: EveningOffer, request: EveningRequest): EveningPools {
  const { parts } = request;

  return {
    stays: parts.includes('stay') ? stays(offer, request) : [{ choice: null, ...NOTHING }],
    dinners: parts.includes('dinner') ? dinners(offer, request) : [{ choice: null, ...NOTHING }],
    nightsOut: parts.includes('night-out')
      ? nightsOut(offer, request)
      : [{ choice: { event: null, bar: null }, ...NOTHING }],
  };
}

/** Puts the candidates in the order the search needs: the highest rank first. */
export function byRank(a: Candidate<unknown>, b: Candidate<unknown>): number {
  return b.rank - a.rank;
}

function stays(offer: EveningOffer, { people, without }: EveningRequest): Candidate<Stay>[] {
  return offer.stays
    .filter(({ id, sleeps }) => sleeps >= people && !without.includes(id))
    .map(stay => candidate(stay, people, stay.quality))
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
        .filter(({ id, open }) => !without.includes(id) && (open === null || isOpenFor(visit, open)))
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
    .map(bar => candidate(bar, people, expectedQuality(bar, chance)));
  const events = offer.events
    .filter(({ categories, id }) => !without.includes(id) && isLiked(categories, eventCategories))
    .map(event => candidate(event, people, event.quality + ONE_NIGHT_BONUS));

  return [
    ...events.map(event => ({ ...event, choice: { event: event.choice, bar: null } })),
    ...bars.map(bar => ({ ...bar, choice: { event: null, bar: bar.choice } })),
    ...events.flatMap(event => bars.map(bar => together(event, bar))),
  ].sort(byRank);
}

/** An event and a drink are as good as the better of the two, and a little better when the other one is good too. */
function together(event: Candidate<EveningEvent>, bar: Candidate<Bar>): Candidate<NightOut> {
  const quality =
    Math.max(event.quality, bar.quality) + (SECOND_STOP_BONUS * Math.min(event.quality, bar.quality)) / 100;

  return { choice: { event: event.choice, bar: bar.choice }, cents: event.cents + bar.cents, quality, rank: quality };
}

function candidate<Place extends Stay | EveningStop>(place: Place, people: number, quality: number): Candidate<Place> {
  return { choice: place, cents: totalCents(placeCosts(place, people)), quality, rank: quality };
}

/** A place that may turn out to be closed is worth less than one that is surely open. */
function expectedQuality({ open, quality }: Dinner | Bar, chance: number): number {
  return open === null ? quality * chance : quality;
}

function isLiked(categories: readonly string[], liked: readonly string[]): boolean {
  return liked.length === 0 || categories.some(category => liked.includes(category));
}
