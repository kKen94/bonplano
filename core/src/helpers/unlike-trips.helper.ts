import { LIKENESS_WEIGHT, MEALS, SEEN_BEFORE } from '../constants.ts';
import type { DayPart } from '../models/day-part.model.ts';
import type { DayChoice, StayChoice, TripChoices } from '../models/trip-choices.model.ts';
import type { TripPlan } from '../models/trip-plan.model.ts';
import { countOf } from './count.helper.ts';

/**
 * Prepares the choices for a trip unlike the ones already proposed.
 *
 * @param choices all that a trip can be made of.
 * @param proposed the trips people have already seen.
 * @returns the same choices, but each is worth less when it was proposed already, or when it looks like what was. A
 *   long trip takes so many places that a small city would soon run out of good ones: so they can come back.
 */
export function unlikeTrips(choices: TripChoices, proposed: readonly TripPlan[]): TripChoices {
  const styles = stylesByPlace(choices);
  const places = proposed.map(({ days }) => days.flatMap(({ stops }) => stops.map(({ place }) => place.id)));
  const looks = places.map(ids => sharesOf(ids.flatMap(id => styles.get(id) ?? [])));
  const seen = places.map(ids => new Set(ids));
  const filled = proposed[0]?.days.map(({ stops }) => new Set(stops.map(({ part }) => part))) ?? [];
  const lossOf = ({ place, styles: own }: DayChoice, part: DayPart): number =>
    (MEALS.includes(part) ? SEEN_BEFORE.meal : SEEN_BEFORE.other) * seen.filter(ids => ids.has(place.id)).length +
    LIKENESS_WEIGHT * looks.reduce((sum, look) => sum + Math.max(0, ...own.map(style => look.get(style) ?? 0)), 0);

  return {
    ...choices,
    stays: choices.stays.map(choice => lowerStay(choice, proposed)),
    days: choices.days.map((day, index) => ({
      ...day,
      parts: day.parts.map(part => ({
        ...part,
        // What the first trip has, the others have too: or the last ones would leave the evenings free.
        needed: part.needed || (filled[index]?.has(part.part) ?? false),
        choices: part.choices.map(choice => ({ ...choice, quality: choice.quality - lossOf(choice, part.part) })),
      })),
    })),
  };
}

function lowerStay(choice: StayChoice, proposed: readonly TripPlan[]): StayChoice {
  const times = proposed.filter(({ stay }) => stay?.id === choice.stay.id).length;

  return { ...choice, quality: choice.quality - SEEN_BEFORE.other * times };
}

function stylesByPlace({ days }: TripChoices): ReadonlyMap<string, readonly string[]> {
  return new Map(
    days.flatMap(({ parts }) => parts.flatMap(part => part.choices.map(({ place, styles }) => [place.id, styles]))),
  );
}

/** How much of a trip each style takes, among the stops of its kind: 1 when all the meals are pizza. */
function sharesOf(styles: readonly string[]): ReadonlyMap<string, number> {
  const familyOf = (style: string): string => style.slice(0, style.indexOf('/'));
  const alike = (style: string): number => styles.filter(other => familyOf(other) === familyOf(style)).length;

  return new Map([...countOf(styles)].map(([style, times]) => [style, times / alike(style)]));
}
