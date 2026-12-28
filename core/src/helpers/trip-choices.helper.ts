import {
  BAR_MINUTES,
  BREAKFAST_MINUTES,
  DAY_PARTS,
  DINNER_MINUTES,
  FAMILY_OF_PART,
  LUNCH_MINUTES,
  MEALS,
  NOTHING_ON_OFFER,
  PASSING_BONUS,
  SOMETHING_TO_DO,
  TABLE_POINTS,
} from '../constants.ts';
import type { DayPart, PartTime } from '../models/day-part.model.ts';
import type { Dinner, Lunch } from '../models/place.model.ts';
import type { TimeSpan } from '../models/time-span.model.ts';
import type { DayChoice, DayChoices, PartChoices, StayChoice, TripChoices } from '../models/trip-choices.model.ts';
import type { DayOffer, TripOffer } from '../models/trip-offer.model.ts';
import type { TripPlace, TripPlaceWithHours } from '../models/trip-plan.model.ts';
import type { TripRequest } from '../models/trip-request.model.ts';
import { isBedFor } from './bed.helper.ts';
import { countOf } from './count.helper.ts';
import { chanceOfBeingOpen, expectedQuality, isWorthATry } from './opening.helper.ts';
import { placeCosts, totalCents } from './place-cost.helper.ts';
import { exactly } from './stop-time.helper.ts';
import { isLiked } from './taste.helper.ts';

/**
 * Collects what a trip can be made of.
 *
 * @param offer what the city offers on each day.
 * @param request what somebody asks for: what they do not like, or cannot use, is left out.
 */
export function choicesFor(offer: TripOffer, request: TripRequest): TripChoices {
  const nights = request.stay ? request.days.length - 1 : 0;
  const days = request.days.map(({ date, from, parts, to }): DayChoices => {
    const day = offer.days.find(other => other.date === date) ?? { ...NOTHING_ON_OFFER, date };

    return {
      date,
      from,
      to,
      parts: DAY_PARTS.filter(part => parts.includes(part)).map(part => partOf(part, day, offer, request)),
    };
  });

  return { stays: nights > 0 ? staysFor(offer, request, nights) : [], nights, days, often: oftenIn(days) };
}

function staysFor(offer: TripOffer, request: TripRequest, nights: number): StayChoice[] {
  return offer.stays
    .filter(stay => isBedFor(stay, request))
    .map(stay => ({ stay, quality: stay.quality, cents: totalCents(placeCosts(stay, request.people, nights)) }));
}

function partOf(part: DayPart, day: DayOffer, { times }: TripOffer, request: TripRequest): PartChoices {
  const { dinnerAt } = request;
  // Whoever says when they want to have dinner has it then.
  const time = part === 'dinner' && dinnerAt !== null ? exactly(dinnerAt) : times[part];

  return {
    part,
    time,
    needed: MEALS.includes(part),
    choices: placesFor(part, day, times, request).flatMap(toChoices(part, time, request)),
  };
}

/** The places somebody would like for a part of the day, with what to expect of each. */
function placesFor(
  part: DayPart,
  day: DayOffer,
  times: TripOffer['times'],
  request: TripRequest,
): { place: TripPlace; minutes: number }[] {
  const wanted = ({ id }: TripPlace): boolean => !request.without.includes(id);
  const withMinutes = <Place extends TripPlace>(
    places: readonly Place[],
    minutes: (place: Place) => number,
  ): { place: Place; minutes: number }[] => places.filter(wanted).map(place => ({ place, minutes: minutes(place) }));
  const happening = day.events.filter(({ categories }) => isLiked(categories, request.eventCategories));
  const events = withMinutes(
    happening.filter(({ time }) => partOfEvent(time, times) === part),
    ({ time }) => time.to - time.from,
  );

  switch (part) {
    case 'breakfast':
      return withMinutes(day.breakfasts, () => BREAKFAST_MINUTES);
    case 'lunch':
      return withMinutes(
        day.lunches.filter(({ kind }) => isLiked([kind], request.lunchKinds)),
        ({ kind }) => LUNCH_MINUTES[kind],
      );
    case 'dinner':
      return withMinutes(
        day.dinners.filter(({ kind }) => isLiked([kind], request.dinnerKinds)),
        ({ kind }) => DINNER_MINUTES[kind],
      );
    case 'evening':
      return [
        ...events,
        ...withMinutes(
          day.bars.filter(({ categories }) => isLiked(categories, request.barCategories)),
          () => BAR_MINUTES.most,
        ),
      ];
    default:
      return [
        ...events,
        ...withMinutes(
          day.visits.filter(({ categories }) => isLiked(categories, request.visitCategories)),
          ({ minutes }) => minutes,
        ),
      ];
  }
}

/** The part of the day an event belongs to: before lunch, before dinner, or after it. */
function partOfEvent({ from }: TimeSpan, { dinner, lunch }: TripOffer['times']): DayPart {
  if (from < lunch.usual) {
    return 'morning';
  }

  return from < dinner.usual ? 'afternoon' : 'evening';
}

/** Makes of each place the choice that it is, or none when it would nearly surely be closed. */
function toChoices(
  part: DayPart,
  { usual }: PartTime,
  { people }: TripRequest,
): (found: { place: TripPlace; minutes: number }, index: number, all: readonly { place: TripPlace }[]) => DayChoice[] {
  const chances = new Map<string, number>();
  const chanceOf = (place: TripPlaceWithHours, minutes: number, all: readonly { place: TripPlace }[]): number => {
    const kind = kindOf(place);
    const known = chances.get(kind);

    if (known !== undefined) {
      return known;
    }

    const alike = all.flatMap(({ place: other }) => (other.type !== 'event' && kindOf(other) === kind ? [other] : []));
    const chance = chanceOfBeingOpen({ from: usual, to: usual + minutes }, alike);

    chances.set(kind, chance);

    return chance;
  };

  return ({ place, minutes }, _, all) => {
    const isPassing = place.type === 'event' || (place.type === 'visit' && place.passing);
    const chance = place.type === 'event' || place.open !== null ? 1 : chanceOf(place, minutes, all);
    const quality = place.type === 'event' ? place.quality : expectedQuality(place, chance);

    if (place.type !== 'event' && !isWorthATry(place.open, chance)) {
      return [];
    }

    return [
      {
        part,
        place,
        minutes,
        cents: totalCents(placeCosts(place, people)),
        quality: quality + (isPassing ? PASSING_BONUS : 0),
        base: baseOf(place),
        styles: stylesOf(place).map(style => `${FAMILY_OF_PART[part]}/${style}`),
      },
    ];
  };
}

function kindOf(place: TripPlaceWithHours): string {
  return place.type === 'lunch' || place.type === 'dinner' ? place.kind : place.type;
}

function baseOf(place: TripPlace): number {
  switch (place.type) {
    case 'breakfast':
      return 0;
    case 'lunch':
    case 'dinner':
      return isTable(place) ? TABLE_POINTS[place.type] : 0;
    default:
      return SOMETHING_TO_DO;
  }
}

function isTable({ kind }: Lunch | Dinner): boolean {
  return kind !== 'street-food';
}

function stylesOf(place: TripPlace): readonly string[] {
  switch (place.type) {
    case 'breakfast':
      return [];
    case 'lunch':
    case 'dinner':
      return [`${place.kind}/${place.cuisine}`];
    case 'event':
      // Two concerts in the same hall look alike too.
      return [...place.categories, `${place.position.latitude}/${place.position.longitude}`];
    default:
      return place.categories;
  }
}

/** The more a style is common in the city, the more times it can come back: two trattorias in a row are fine in Bologna. */
function oftenIn(days: readonly DayChoices[]): ReadonlyMap<string, number> {
  const parts = days.flatMap(day => day.parts);

  return new Map(
    [...new Set(Object.values(FAMILY_OF_PART))].flatMap(family => {
      const asked = parts.filter(({ part }) => FAMILY_OF_PART[part] === family);
      const choices = asked.flatMap(part => part.choices);

      return [...countOf(choices.flatMap(({ styles }) => styles))].map(
        ([style, times]) => [style, Math.max(1, (times / choices.length) * asked.length)] as const,
      );
    }),
  );
}
