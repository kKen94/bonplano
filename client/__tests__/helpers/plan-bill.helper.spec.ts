import { billOf, roundTogether } from '@/helpers/plan-bill.helper';
import { bestPlan, cost, dinner, event, plannedDay, tripPlan, visit } from '../fixtures/plans.fixture';

describe('rounding together', () => {
  it.each([
    [
      [1.5, 1.5],
      [2, 1],
    ],
    [
      [0.4, 0.3, 0.3],
      [1, 0, 0],
    ],
    [
      [10.2, 10.2],
      [10, 10],
    ],
    [
      [12, 30],
      [12, 30],
    ],
    [[], []],
  ])('Given %j, When they are rounded, Then they are %j, that add up to their total', (amounts, expected) => {
    expect(roundTogether(amounts.map(amount => ({ amount }))).map(({ amount }) => amount)).toEqual(expected);
  });
});

describe('the money of a plan', () => {
  it('Given an evening, When it is added up, Then every euro is in one place', () => {
    const plan = bestPlan();

    expect(billOf(plan)).toEqual({
      total: 184,
      // What a bed usually costs is not what it costs that night.
      estimated: 90,
      days: [{ planned: plan.days[0], total: 90, stops: [60, 30] }],
      spent: { sleep: 94, eat: 60, fun: 30, rides: 0 },
    });
  });

  it('Given two days with cents, rides and guesses, When they are added up, Then no two numbers disagree', () => {
    const first = plannedDay([dinner(), event()], {
      costs: [cost('trattoria', 50.5, true), cost('trattoria', 4), cost('quartet', 0), cost(null, 9.2)],
    });
    const second = plannedDay([visit()], { costs: [cost('museum', 16.6)] });

    // Together they are 170.6. What loses the most by dropping its cents gets one more: the museum, and the dinner.
    expect(billOf(tripPlan([first, second], { stayCosts: [cost('flat', 90.3)] }))).toEqual({
      total: 171,
      estimated: 51,
      days: [
        { planned: first, total: 64, stops: [55, 0] },
        { planned: second, total: 17, stops: [17] },
      ],
      spent: { sleep: 90, eat: 55, fun: 17, rides: 9 },
    });
  });
});
