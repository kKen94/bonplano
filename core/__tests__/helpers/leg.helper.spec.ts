import { describe, expect, it } from 'vitest';
import { legBetween, legFromStay } from '../../src/helpers/leg.helper.ts';
import { away } from '../fixtures/evening.fixture.ts';

describe('legBetween', () => {
  // Every minute on foot is 75 metres. The first 750 are free, and then a kilometre costs ten points.
  it.each([
    ['ten minutes away', 10, { minutesOnFoot: 10, ride: false, minutes: 10, loss: 0 }],
    ['twenty minutes away', 20, { minutesOnFoot: 20, ride: false, minutes: 20, loss: 7.5 }],
    ['as far as somebody walks', 30, { minutesOnFoot: 30, ride: false, minutes: 30, loss: 15 }],
    // Three kilometres at 15 an hour are twelve minutes, after ten to wait for the ride.
    ['farther than somebody walks', 40, { minutesOnFoot: 40, ride: true, minutes: 22, loss: 22.5 }],
  ])('Given a stop %s, When somebody goes there, Then the way has its time and its loss', (_, minutes, expected) => {
    const { loss, ...way } = legBetween(away(0), away(minutes));
    const { loss: expectedLoss, ...expectedWay } = expected;

    expect(way).toEqual(expectedWay);
    expect(loss).toBeCloseTo(expectedLoss, 2);
  });
});

describe('legFromStay', () => {
  it.each([
    [10, 0],
    [20, 3.75],
    [40, 11.25],
  ])('Given a stay %d minutes away, When a day starts or ends there, Then the way costs half', (minutes, loss) => {
    const leg = legFromStay(away(minutes), away(0));

    expect(leg.loss).toBeCloseTo(loss, 2);
    expect(leg.minutesOnFoot).toBe(minutes);
  });

  it('Given somebody who does not sleep there, When a day starts, Then there is no way to go', () => {
    expect(legFromStay(null, away(40))).toEqual({ minutesOnFoot: 0, ride: false, minutes: 0, loss: 0 });
  });
});
