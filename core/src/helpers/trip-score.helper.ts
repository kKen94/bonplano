import { BALANCED_WITHIN, IMBALANCE_WEIGHT, NEEDED_POINTS, UNSPENT_TOLERANCE } from '../constants.ts';
import type { DayPart } from '../models/day-part.model.ts';
import type { StayChoice } from '../models/trip-choices.model.ts';
import type { DayDraft, TripDraft } from '../models/trip-draft.model.ts';
import type { TripProblem } from '../models/trip-problem.model.ts';
import { lossForRepeats } from './repeats.helper.ts';

/** Puts a stay and some days together, and tells how good the whole of it is. */
export function tripOf(problem: TripProblem, stay: StayChoice | null, days: readonly DayDraft[]): TripDraft {
  const { centWorth, choices, purse, weight } = problem;
  const cents = days.reduce((sum, day) => sum + day.cents, stay?.cents ?? 0);
  const good = choices.nights * (stay?.quality ?? 0) + days.reduce((sum, { points }) => sum + points, 0);
  const lost =
    NEEDED_POINTS * weight * neededButFree(problem, days) +
    lossForRepeats(days, choices.often) +
    lossBeyond(problem, centsBeyond(problem, stay, days)) +
    centWorth * Math.max(0, purse * (1 - UNSPENT_TOLERANCE) - cents);

  return { stay, days, cents, score: good - lost };
}

function neededButFree({ choices }: TripProblem, days: readonly DayDraft[]): number {
  return choices.days
    .flatMap(({ parts }, index) => parts.map(part => ({ ...part, stops: (days[index] as DayDraft).stops })))
    .filter(({ needed, part, stops }) => needed && stops.every(({ choice }) => choice.part !== part)).length;
}

/** Tells whether a trip is all on one level. */
export function isBalanced(problem: TripProblem, { days, stay }: TripDraft): boolean {
  return centsBeyond(problem, stay, days) <= problem.purse * BALANCED_WITHIN;
}

/** What a trip loses when some cents go to a part beyond its limit, in points. */
export function lossBeyond({ purse, weight }: TripProblem, cents: number): number {
  return (IMBALANCE_WEIGHT * weight * 100 * Math.max(0, cents)) / Math.max(1, purse);
}

/** How many cents go to a part beyond its limit, all together. */
function centsBeyond({ limits, rideCents }: TripProblem, stay: StayChoice | null, days: readonly DayDraft[]): number {
  // Whoever sleeps far away pays for the rides too.
  const rides = days.reduce((sum, day) => sum + day.rides, 0) * rideCents;
  let beyond = stay === null ? 0 : Math.max(0, stay.cents + rides - limits.stay);

  for (const { stops } of days) {
    const spent = new Map<DayPart, number>();

    for (const { choice } of stops) {
      spent.set(choice.part, (spent.get(choice.part) ?? 0) + choice.cents);
    }

    for (const [part, cents] of spent) {
      beyond += Math.max(0, cents - limits.parts[part]);
    }
  }

  return beyond;
}
