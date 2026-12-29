import { swapOptions } from '@/helpers/swap-options.helper';
import { idsIn, readSwaps, swapsFor, withSwaps, writeSwaps } from '@/helpers/swaps.helper';
import i18n from '@/i18n';
import { EVERYTHING, ONLY_PLACES, SATURDAY, SUNDAY, SUSHI, TRATTORIA } from '../fixtures/city.fixture';
import { bestPlan, dinner, event, plannedDay, tripPlan } from '../fixtures/plans.fixture';
import { cityData, question } from '../fixtures/question.fixture';

const data = cityData();
const evening = bestPlan({}, EVERYTHING);
const TRIP = { length: 'trip', nights: 1, budget: 400 } as const;

describe('what could be there instead', () => {
  it('Given an evening, When its dinner is changed, Then each plan has another one, and the rest is the same', () => {
    const others = swapsFor(question(), data, evening, { date: SATURDAY, from: 'trattoria' });

    expect(idsIn(evening, SATURDAY)).toEqual(['trattoria', 'quartet']);
    expect(others.length).toBeGreaterThan(1);
    expect(others.every(other => idsIn(other, SATURDAY)[1] === 'quartet')).toBe(true);
    expect(others.some(other => idsIn(other, SATURDAY)[0] === 'trattoria')).toBe(false);
  });

  it('Given an evening, When its bed is changed, Then only the bed is another', () => {
    const others = swapsFor(question(), data, evening, { date: null, from: 'flat' });

    expect(others.map(other => idsIn(other, null))).toEqual([['attic'], ['guesthouse']]);
    expect(others.map(other => idsIn(other, SATURDAY))).toEqual(others.map(() => ['trattoria', 'quartet']));
  });

  it('Given an evening with nothing after dinner, When its dinner is changed, Then the page still says so', () => {
    const files = { ...ONLY_PLACES, places: [TRATTORIA, SUSHI] };
    const [other] = swapsFor(question(), cityData(files), bestPlan({}, files), { date: SATURDAY, from: 'trattoria' });

    expect(other && idsIn(other, SATURDAY)).toEqual(['sushi']);
    expect(other?.days[0]?.missing).toEqual(['evening']);
  });

  it('Given a trip, When a stop or the bed is changed, Then the other days are the same', () => {
    const trip = bestPlan(TRIP, EVERYTHING);
    const [from = ''] = idsIn(trip, SUNDAY);
    const saturday = idsIn(trip, SATURDAY);

    const others = swapsFor(question(TRIP), data, trip, { date: SUNDAY, from });

    expect(others.length).toBeGreaterThan(0);
    expect(others.map(other => idsIn(other, SATURDAY))).toEqual(others.map(() => saturday));
    expect(others.some(other => idsIn(other, SUNDAY).includes(from))).toBe(false);
    expect(
      swapsFor(question(TRIP), data, trip, { date: null, from: 'flat' }).flatMap(other => idsIn(other, null)),
    ).not.toContain('flat');
  });

  it('Given nobody who sleeps there, When it is asked where, Then it is nowhere', () => {
    expect(idsIn(bestPlan({ sections: ['eat'] }), null)).toEqual(['']);
  });
});

describe('the changes in the address', () => {
  const CHANGES = [
    { date: SATURDAY, from: 'trattoria', to: 'osteria' },
    { date: null, from: 'flat', to: 'guesthouse' },
  ];

  it('Given some changes, When they are written and read again, Then they are the same', () => {
    expect(writeSwaps(CHANGES)).toBe('2027-01-16.trattoria.osteria,stay.flat.guesthouse');
    expect(readSwaps(writeSwaps(CHANGES))).toEqual(CHANGES);
    expect(readSwaps('')).toEqual([]);
  });

  it('Given changes that make no sense, When they are read, Then they are left out', () => {
    expect(readSwaps('tomorrow.a.b,2027-01-16.a,stay.a.b.c,stay.A.b,stay.a.b')).toEqual([
      { date: null, from: 'a', to: 'b' },
    ]);
  });

  it('Given more changes than an address can have, When they are read, Then the first ones count', () => {
    expect(readSwaps(Array.from({ length: 30 }, () => 'stay.a.b').join())).toHaveLength(20);
  });

  it('Given a proposal, When the changes are made, Then it has the new places', () => {
    const changed = withSwaps(question(), data, evening, CHANGES);

    expect(idsIn(changed, SATURDAY)).toEqual(['osteria', 'quartet']);
    expect(idsIn(changed, null)).toEqual(['guesthouse']);
    expect(changed.total).toBe(56 + 30 + 64);
  });

  it('Given a change that is not possible any more, When it is made, Then the plan is as it was', () => {
    expect(withSwaps(question(), data, evening, [{ date: SATURDAY, from: 'trattoria', to: 'closed' }])).toBe(evening);
  });
});

describe('what each change would do', () => {
  const { t } = i18n;

  it('Given another dinner, When it is offered, Then it says what it is, when, and how much more it costs', () => {
    const others = [
      withSwaps(question(), data, evening, [{ date: SATURDAY, from: 'trattoria', to: 'sushi' }]),
      withSwaps(question(), data, evening, [{ date: SATURDAY, from: 'trattoria', to: 'pizzeria' }]),
    ];

    expect(swapOptions(evening, others, SATURDAY, data, t, 'en')).toEqual([
      { id: 'sushi', section: 'eat', icon: 'fork', name: 'Gamma Sushi', what: 'Japanese food, 20:00', more: 6 },
      { id: 'pizzeria', section: 'eat', icon: 'fork', name: 'Pizzeria Beta', what: 'Pizza, 20:00', more: -24 },
    ]);
  });

  it('Given another bed, When it is offered, Then it says what people think of it', () => {
    const others = [withSwaps(question(), data, evening, [{ date: null, from: 'flat', to: 'guesthouse' }])];

    expect(swapOptions(evening, others, null, data, t, 'en')).toEqual([
      {
        id: 'guesthouse',
        section: 'sleep',
        icon: 'bed',
        name: 'B&B, Centre',
        what: '4.75 out of 5, 40 reviews on Airbnb',
        more: -30,
      },
    ]);
  });

  it('Given plans that change nothing, When they are offered, Then there is nothing to pick', () => {
    const homely = tripPlan([plannedDay([dinner(), event()])]);

    expect(swapOptions(evening, [homely], null, data, t, 'en')).toEqual([]);
    expect(swapOptions(evening, [evening], SATURDAY, data, t, 'en')).toEqual([]);
  });
});
