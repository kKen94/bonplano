import { type EveningPlan, eveningOffer, proposeEvenings } from 'core';
import { asEvening, asTrip, partsLeftOut } from '@/helpers/evening-as-trip.helper';
import { toEveningRequest } from '@/helpers/request.helper';
import { ONE_EVENING, ONLY_PLACES, SATURDAY, TRATTORIA } from '../fixtures/city.fixture';
import { question } from '../fixtures/question.fixture';

/** The one evening there is: a bed for 90 and 4 of tax, dinner for 60, the quartet for 30. */
function evening(sections: ('eat' | 'sleep' | 'fun')[] = ['eat', 'sleep', 'fun']): EveningPlan {
  const offer = eveningOffer(ONE_EVENING, SATURDAY);
  const [plan] = proposeEvenings(offer, toEveningRequest(question({ sections }), ONE_EVENING, offer));

  if (plan === undefined) {
    throw new Error('There is an evening to propose.');
  }

  return plan;
}

describe('what is left out of an evening', () => {
  const TOWN = { ...ONLY_PLACES, places: [TRATTORIA] };

  it.each([
    ['nothing after dinner', {}, TOWN, ['evening']],
    ['nothing after dinner, for who goes home', { sections: ['eat', 'sleep'] as const }, TOWN, []],
    ['something to do', {}, ONE_EVENING, []],
  ])('Given %s, When an evening is asked, Then what is missing is known', (_, changes, files, expected) => {
    const asked = question(changes);

    expect(partsLeftOut(asked, toEveningRequest(asked, files, eveningOffer(files, SATURDAY)))).toEqual(expected);
  });
});

describe('an evening as a trip of one day', () => {
  it('Given an evening with a bed, When it is a trip, Then what the bed costs is not of the day', () => {
    const { days, stay, stayCosts, total } = asTrip(evening(), SATURDAY);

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
    const { days, stay, stayCosts, total } = asTrip(evening(['eat', 'fun']), SATURDAY);

    expect([stay, stayCosts]).toEqual([null, []]);
    expect([days[0]?.total, total]).toEqual([90, 90]);
  });

  it('Given an evening with nothing after dinner, When it is a trip, Then it says what is left free', () => {
    expect(asTrip(evening(['eat']), SATURDAY, ['evening']).days[0]?.missing).toEqual(['evening']);
  });

  it('Given a trip that was an evening, When it is one again, Then nothing is lost but its score', () => {
    const before = evening();

    const after = asEvening(asTrip(before, SATURDAY));

    expect(after).toMatchObject({ ...before, costs: after.costs, score: 0 });
    expect(after.costs).toHaveLength(before.costs.length);
    expect(after.costs).toEqual(expect.arrayContaining([...before.costs]));
  });

  it('Given a trip without days, When it is an evening, Then there is nobody to bring back', () => {
    expect(asEvening({ ...asTrip(evening(), SATURDAY), days: [] })).toMatchObject({ stops: [], wayBack: null });
  });
});
