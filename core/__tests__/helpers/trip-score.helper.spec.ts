import { describe, expect, it } from 'vitest';
import { layTrip } from '../../src/helpers/trip-draw.helper.ts';
import { problemFor } from '../../src/helpers/trip-problem.helper.ts';
import { isBalanced, lossBeyond } from '../../src/helpers/trip-score.helper.ts';
import type { DayPart } from '../../src/models/day-part.model.ts';
import type { Stay } from '../../src/models/place.model.ts';
import type { TripDraft } from '../../src/models/trip-draft.model.ts';
import type { DayOffer } from '../../src/models/trip-offer.model.ts';
import type { TripProblem } from '../../src/models/trip-problem.model.ts';
import type { TripRequest } from '../../src/models/trip-request.model.ts';
import { away, bar, dinner, span, stay } from '../fixtures/evening.fixture.ts';
import { ALL_PARTS, dayOffer, tripOffer, tripRequest } from '../fixtures/trip.fixture.ts';

/** What fills each part of the day: the garden, and not the museum again, in the afternoon. */
const STOPS: Readonly<Record<DayPart, string>> = {
  breakfast: 'breakfast',
  morning: 'museum',
  lunch: 'lunch',
  afternoon: 'garden',
  dinner: 'dinner',
  evening: 'bar',
};

interface Given {
  readonly parts?: readonly DayPart[];
  readonly day?: Partial<DayOffer>;
  readonly bed?: Partial<Stay>;
  readonly asked?: Partial<TripRequest>;
}

/** One whole day and its night for two, that cost 290 with all their parts. */
function tripWith({ asked = {}, bed = {}, day = {}, parts = ALL_PARTS }: Given = {}): {
  problem: TripProblem;
  trip: TripDraft;
} {
  const days = [dayOffer('2026-10-10', day), dayOffer('2026-10-11')];
  const problem = problemFor(
    tripOffer({ days, stays: [stay('stay', bed)] }),
    tripRequest({
      budget: 290,
      stay: true,
      days: [
        { date: '2026-10-10', ...span('9:00', '26:00'), parts: ALL_PARTS },
        { date: '2026-10-11', ...span('9:00', '26:00'), parts: [] },
      ],
      ...asked,
    }),
  );
  const stops = parts.flatMap(part => {
    const choices = problem.choices.days[0]?.parts.find(other => other.part === part)?.choices ?? [];

    return choices.find(({ place }) => place.id === STOPS[part]) ?? [];
  });

  return { problem, trip: layTrip(problem, problem.choices.stays[0] ?? null, [stops, []]) as TripDraft };
}

describe('tripOf', () => {
  it('Given a whole day and its night, When they are weighed, Then their points add up', () => {
    const { trip } = tripWith();

    expect(trip.cents).toBe(29000);
    // The night and breakfast 80 each, the two visits 130 each, lunch 100, dinner 120 and the drink 110. Lunch and
    // dinner are both in a trattoria, on the same day: 25 less.
    expect(trip.score).toBeCloseTo(80 + 80 + 130 + 130 + 100 + 120 + 110 - 25, 2);
  });

  it('Given a trip without a meal, When it is weighed, Then nothing makes up for it', () => {
    const { trip } = tripWith({ parts: ALL_PARTS.filter(part => part !== 'breakfast') });

    // The breakfast is 80 points and 10 of the 290: what is spent is still more than nine tenths.
    expect(trip.score).toBeCloseTo(725 - 80 - (10_000 * 7) / 3, 2);
  });

  it('Given a trip without a visit, When it is weighed, Then it only misses what the visit is worth', () => {
    const { trip } = tripWith({ parts: ALL_PARTS.filter(part => part !== 'morning') });

    // The 270 that are spent are more than nine tenths of 290.
    expect(trip.score).toBeCloseTo(725 - 130, 2);
  });

  it('Given money that is left, When a trip is weighed, Then only what is beyond a tenth counts', () => {
    const { trip } = tripWith({ asked: { budget: 390 } });

    // Nine tenths of 390 are 351, so 61 are too many: 21 hundredths of what the trip usually costs.
    expect(trip.score).toBeCloseTo(725 - ((6100 / 29000) * 100 * 7) / 3, 2);
  });

  it.each([
    ['takes less than it can', 200, 400, 0, true],
    ['takes all that it can, 55 in a hundred', 247.5, 450, 0, true],
    ['goes 5 in a hundred past it', 300, 500, 5, true],
    ['goes a little further', 301, 501, 5.08, false],
  ])('Given a stay that %s, When a trip is weighed, Then what is beyond its share counts', (...given) => {
    const [, price, budget, beyond, balanced] = given;
    const { problem, trip } = tripWith({ bed: { price }, asked: { budget } });

    // Six points for each hundredth, and for each of the two evenings and a third that the trip is worth.
    expect(trip.score).toBeCloseTo(725 - 6 * beyond * (7 / 3), 1);
    expect(isBalanced(problem, trip)).toBe(balanced);
  });

  it('Given a stay that takes two rides a day, When a trip is weighed, Then they count as its price', () => {
    const { problem, trip } = tripWith({ bed: { price: 290.8, position: away(-40) }, asked: { budget: 500 } });

    expect(trip.cents).toBe(29080 + 20000 + 920);
    // As if it cost 300. The way is 3 km to breakfast and 3 back from the bar: 2.25 too many, at five points each.
    expect(trip.score).toBeCloseTo(725 - 6 * 5 * (7 / 3) - 2 * 11.25, 2);
    expect(isBalanced(problem, trip)).toBe(true);
  });

  it('Given a dear dinner and a dear drink, When a trip is weighed, Then what is beyond adds up', () => {
    const day = { dinners: [dinner('dinner', { price: 75 })], bars: [bar('bar', { price: 60 })] };
    const { problem, trip } = tripWith({ day, asked: { budget: 450 } });

    // Of 450 dinner can take 131.625 and takes 150; the drink can take 94.5 and takes 120: 43.875 too much.
    expect(trip.score).toBeCloseTo(725 - 6 * (43.875 / 4.5) * (7 / 3), 2);
    expect(isBalanced(problem, trip)).toBe(false);
  });
});

describe('lossBeyond', () => {
  it('Given nothing beyond a limit, When it is weighed, Then nothing is lost', () => {
    const { problem } = tripWith();

    expect(lossBeyond(problem, -500)).toBe(0);
    expect(lossBeyond(problem, 0)).toBe(0);
    expect(lossBeyond(problem, 290)).toBeCloseTo(6 * (7 / 3), 10);
  });

  it('Given a trip where everything is free, When a cent goes beyond, Then the loss is still a number', () => {
    const { problem } = tripWith();

    expect(lossBeyond({ ...problem, purse: 0 }, 1)).toBeCloseTo(600 * (7 / 3), 8);
  });
});
