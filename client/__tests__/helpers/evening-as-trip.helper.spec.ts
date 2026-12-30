import { type EveningPlan, eveningOffer, proposeEvenings } from 'core';
import { asEvening, asTrip } from '@/helpers/evening-as-trip.helper';
import { toEveningRequest } from '@/helpers/request.helper';
import type { Question } from '@/models/question.model';
import { ONE_EVENING, SATURDAY } from '../fixtures/city.fixture';
import { question } from '../fixtures/question.fixture';

/** The one evening there is: a bed for 90 and 4 of tax, dinner for 60, the quartet for 30. */
function evening(changes: Partial<Question> = {}): EveningPlan {
  const [plan] = proposeEvenings(eveningOffer(ONE_EVENING, SATURDAY), toEveningRequest(question(changes), ONE_EVENING));

  if (plan === undefined) {
    throw new Error('There is an evening to propose.');
  }

  return plan;
}

describe('an evening as a trip of one day', () => {
  it('Given an evening with a bed, When it is a trip, Then what the bed costs is not of the day', () => {
    const { days, stay, stayCosts, total } = asTrip(evening(), question());

    expect(stay?.id).toBe('flat');
    expect(stayCosts.map(({ name, amount }) => [name, amount])).toEqual([
      ['price', 90],
      ['tourist-tax', 4],
    ]);
    expect(days).toHaveLength(1);
    expect(days[0]).toMatchObject({ date: SATURDAY, missing: [], total: 90 });
    expect(days[0]?.stops.map(({ part, place }) => [part, place.id])).toEqual([
      ['dinner', 'trattoria'],
      ['evening', 'quartet'],
    ]);
    expect(total).toBe(184);
  });

  it('Given an evening without a bed, When it is a trip, Then all it costs is of the day', () => {
    const asked = question({ sections: ['eat', 'fun'] });
    const { days, stay, stayCosts, total } = asTrip(evening(asked), asked);

    expect([stay, stayCosts]).toEqual([null, []]);
    expect([days[0]?.total, total]).toEqual([90, 90]);
  });

  it.each([
    ['they wanted to go out too', ['eat', 'sleep', 'fun'] as const, ['evening']],
    ['that is what they wanted', ['eat', 'sleep'] as const, []],
  ])('Given an evening that ends with dinner, When %s, Then it says what is left free', (_, sections, expected) => {
    const endsWithDinner = evening({ sections: ['eat', 'sleep'] });

    expect(asTrip(endsWithDinner, question({ sections })).days[0]?.missing).toEqual(expected);
  });

  it('Given a trip that was an evening, When it is one again, Then nothing is lost but its score', () => {
    const before = evening();

    const after = asEvening(asTrip(before, question()));

    expect(after).toMatchObject({ ...before, costs: after.costs, score: 0 });
    expect(after.costs).toHaveLength(before.costs.length);
    expect(after.costs).toEqual(expect.arrayContaining([...before.costs]));
  });

  it('Given a trip without days, When it is an evening, Then there is nobody to bring back', () => {
    expect(asEvening({ ...asTrip(evening(), question()), days: [] })).toMatchObject({ stops: [], wayBack: null });
  });
});
