import { BACK_AGAIN, REPEATED_WEIGHT, SAME_SPOT } from '../constants.ts';
import type { Position } from '../models/position.model.ts';
import type { DayChoice, DayChoices } from '../models/trip-choices.model.ts';
import type { DayDraft } from '../models/trip-draft.model.ts';
import type { TripPlace } from '../models/trip-plan.model.ts';
import { countOf } from './count.helper.ts';
import { kilometresOnFoot } from './distance.helper.ts';

/** What some days of a trip have already. */
export interface Seen {
  /** How many times they go to each place, by its id. */
  readonly places: ReadonlyMap<string, number>;
  /** Where the visits are. */
  readonly spots: readonly Position[];
  /** How many times each style is there. */
  readonly styles: ReadonlyMap<string, number>;
}

export function choicesIn(days: readonly DayDraft[]): DayChoice[] {
  return days.flatMap(({ stops }) => stops.map(({ choice }) => choice));
}

export function seenIn(choices: readonly DayChoice[]): Seen {
  return {
    places: countOf(choices.map(({ place }) => place.id)),
    spots: choices.filter(({ place }) => place.type === 'visit').map(({ place }) => place.position),
    styles: countOf(choices.flatMap(({ styles }) => styles)),
  };
}

/** What can still be there on a day, after what the other days have. */
export function stillFree(day: DayChoices, seen: Seen): DayChoices {
  return {
    ...day,
    parts: day.parts.map(part => ({ ...part, choices: part.choices.filter(choice => !isDone(choice, seen)) })),
  };
}

/** Tells whether a place cannot be there on another day: nobody goes back to a museum, or to the same concert. */
export function isDone({ place }: DayChoice, { places, spots }: Seen): boolean {
  switch (place.type) {
    case 'event':
      return places.has(place.id);
    case 'visit':
      return spots.some(spot => isSameSpot(spot, place.position));
    default:
      return false;
  }
}

/** Tells whether two stops are the same place, or two visits on the same spot: a church and its tower. */
export function isSamePlace(a: TripPlace, b: TripPlace): boolean {
  return a.id === b.id || (a.type === 'visit' && b.type === 'visit' && isSameSpot(a.position, b.position));
}

function isSameSpot(a: Position, b: Position): boolean {
  return kilometresOnFoot(a, b) <= SAME_SPOT;
}

/** What a trip loses because of all that comes back in it, in points. */
export function lossForRepeats(days: readonly DayDraft[], often: ReadonlyMap<string, number>): number {
  const choices = choicesIn(days);
  const { styles } = seenIn(choices);
  const seen = new Set<string>();
  let loss = 0;

  for (const choice of choices) {
    loss += seen.has(choice.place.id) ? backAgain(choice) : 0;
    seen.add(choice.place.id);
  }

  for (const [style, times] of styles) {
    loss += REPEATED_WEIGHT * Math.max(0, times - (often.get(style) ?? 1));
  }

  return loss;
}

/** What a trip loses for one more stop, because of what the other days have already, in points. */
export function lossForOneMore(
  choice: DayChoice,
  { places, styles }: Seen,
  often: ReadonlyMap<string, number>,
): number {
  return choice.styles.reduce(
    (loss, style) => loss + REPEATED_WEIGHT * lastTooMany((styles.get(style) ?? 0) + 1, often.get(style) ?? 1),
    places.has(choice.place.id) ? backAgain(choice) : 0,
  );
}

function backAgain({ part }: DayChoice): number {
  return part === 'breakfast' ? BACK_AGAIN.breakfast : BACK_AGAIN.anywhere;
}

/** How much of the last time is too many, from 0 to 1, when they can be `often` times: it is not always a whole number. */
function lastTooMany(times: number, often: number): number {
  return Math.min(1, Math.max(0, times - often));
}
