import type { TripPlan } from 'core';
import { dayRows, wayBackOf } from '@/helpers/day-rows.helper';
import { billOf } from '@/helpers/plan-bill.helper';
import i18n from '@/i18n';
import type { DayRow } from '@/models/day-row.model';
import { EVERYTHING, ONE_EVENING, QUARTET, TRATTORIA, away } from '../fixtures/city.fixture';
import { bestPlan, breakfast, cost, dinner, event, plannedDay, tripPlan } from '../fixtures/plans.fixture';
import { cityData } from '../fixtures/question.fixture';

const { t } = i18n;

function rowsOf(plan: TripPlan, index = 0): DayRow[] {
  const day = plan.days[index];

  if (day === undefined) {
    throw new Error('The plan has no such day.');
  }

  return dayRows(plan, day, billOf(plan).days[index]?.stops ?? [], cityData(), t);
}

describe('the stops of a day', () => {
  it('Given an evening, When it is shown, Then each stop says when, where, what and how much', () => {
    expect(
      rowsOf(bestPlan()).map(({ place, costs, ...line }) => ({ ...line, id: place.id, costs: costs.length })),
    ).toEqual([
      {
        id: 'trattoria',
        costs: 1,
        section: 'eat',
        icon: 'fork',
        when: '20:00–21:30',
        name: 'Trattoria Alfa',
        what: 'Local cooking',
        amount: 60,
        estimated: false,
        way: 'Right next door to your bed',
      },
      {
        id: 'quartet',
        costs: 1,
        section: 'fun',
        icon: 'ticket',
        when: '21:45–23:15',
        name: 'The quartet',
        what: 'Concert',
        amount: 30,
        estimated: false,
        way: 'Right next door',
      },
    ]);
  });

  it('Given places far from each other, When they are shown, Then it says how to get there, and back', () => {
    const files = {
      ...ONE_EVENING,
      places: [{ ...TRATTORIA, position: away(10) }],
      events: [{ ...QUARTET, position: away(11) }],
    };
    const plan = bestPlan({}, files);

    expect(rowsOf(plan).map(({ way }) => way)).toEqual(['10 minutes on foot from your bed', '1 minute on foot']);
    expect(plan.days.map(day => wayBackOf(day, t))).toEqual(['Then 11 minutes on foot to your bed']);
  });

  it('Given places too far to walk, When they are shown, Then they are a ride away', () => {
    const far = { minutesOnFoot: 40, ride: true };
    const { stay } = bestPlan();
    const day = plannedDay([dinner(), event()], { wayBack: far });
    const plan = tripPlan([{ ...day, stops: day.stops.map(stop => ({ ...stop, way: far })) }], { stay });

    expect(rowsOf(plan).map(({ way }) => way)).toEqual(['By public transport from your bed', 'By public transport']);
    expect(wayBackOf(day, t)).toBe('Then by public transport to your bed');
  });

  it('Given somebody who sleeps at home, When the evening is shown, Then nothing starts from a bed', () => {
    const plan = bestPlan({ sections: ['eat', 'fun'] });

    expect(rowsOf(plan).map(({ way }) => way)).toEqual([null, 'Right next door']);
    expect(plan.days.map(day => wayBackOf(day, t))).toEqual([null]);
  });

  it('Given one day, When it is shown, Then the times are alone, and a breakfast says that it is one', () => {
    const [first, second] = rowsOf(bestPlan({ length: 'day', parts: ['breakfast', 'lunch'] }, EVERYTHING));

    expect(first).toMatchObject({ when: '09:00–09:45', what: 'Breakfast', way: null });
    expect(second).toMatchObject({ when: '13:00–14:15', what: 'Local cooking' });
  });

  it('Given a trip, When a day is shown, Then the parts of the day are there, but for events and drinks', () => {
    const rows = rowsOf(bestPlan({ length: 'trip', nights: 1, budget: 400, leave: 'evening' }, EVERYTHING), 1);

    expect(rows[0]).toMatchObject({ when: 'Breakfast, 09:00–09:45', what: '' });
    expect(rows.find(({ place }) => place.type === 'event')?.when).toBe('10:00–11:30');
    expect(rows.find(({ place }) => place.type === 'dinner')?.when).toBe('Dinner, 20:00–21:30');
  });

  it('Given a price that nobody knows, When it is shown, Then it is a guess, and the others are not', () => {
    const day = plannedDay([breakfast(), dinner({ id: 'sushi' })], {
      costs: [cost('cafe', 8), cost('sushi', 66, true)],
    });

    expect(rowsOf(tripPlan([day])).map(({ amount, estimated }) => [amount, estimated])).toEqual([
      [8, false],
      [66, true],
    ]);
  });

  it('Given fewer amounts than stops, When they are shown, Then the ones that are missing are nothing', () => {
    const day = plannedDay([dinner()]);

    expect(dayRows(tripPlan([day]), day, [], cityData(), t).map(({ amount }) => amount)).toEqual([0]);
  });
});
