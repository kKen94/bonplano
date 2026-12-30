import { cardLines } from '@/helpers/card-lines.helper';
import i18n from '@/i18n';
import { ONE_EVENING } from '../fixtures/city.fixture';
import { bestPlan, breakfast, dinner, event, lunch, plannedDay, tripPlan, visit } from '../fixtures/plans.fixture';
import { cityData } from '../fixtures/question.fixture';

const { t } = i18n;

describe('a plan at a glance', () => {
  it('Given an evening, When it is on a card, Then there is every stop, and the bed after them', () => {
    expect(cardLines(bestPlan(), cityData(), t, 'en')).toEqual([
      { key: 'trattoria', when: '20:00', what: 'Trattoria Alfa' },
      { key: 'quartet', when: '21:45', what: 'The quartet' },
      { key: 'stay', when: 'Night', what: 'Whole place, Centre' },
    ]);
  });

  it('Given an evening of somebody who sleeps at home, When it is on a card, Then there is no night', () => {
    expect(cardLines(bestPlan({ sections: ['eat', 'fun'] }), cityData(), t, 'en').map(({ key }) => key)).toEqual([
      'trattoria',
      'quartet',
    ]);
  });

  it('Given an evening that ends with dinner, When they wanted to go out too, Then the card says it is free', () => {
    const files = { ...ONE_EVENING, events: [] };

    expect(cardLines(bestPlan({}, files), cityData(files), t, 'en')).toEqual([
      { key: 'trattoria', when: '20:00', what: 'Trattoria Alfa' },
      { key: 'evening', when: 'Evening', what: 'Left free' },
      { key: 'stay', when: 'Night', what: 'Whole place, Centre' },
    ]);
  });

  it('Given a trip, When it is on a card, Then there are the bed and the best two stops of the first three days', () => {
    const { stay } = bestPlan();
    const days = [
      plannedDay([]),
      plannedDay([visit({ quality: 50 }), lunch({ quality: 70 }), event({ quality: 90 })], { date: '2027-01-17' }),
      plannedDay([breakfast()], { date: '2027-01-18' }),
      plannedDay([dinner()], { date: '2027-01-19' }),
      plannedDay([dinner({ id: 'osteria' })], { date: '2027-01-20' }),
    ];

    expect(cardLines(tripPlan(days, { stay }), cityData(), t, 'en')).toEqual([
      { key: 'stay', when: 'Night', what: 'Whole place, Centre' },
      { key: '2027-01-17', when: '17 Sun', what: 'Pizzeria Beta, The quartet' },
      { key: '2027-01-18', when: '18 Mon', what: 'Caffè Epsilon' },
      { key: '2027-01-19', when: '19 Tue', what: 'Trattoria Alfa' },
    ]);
  });

  it('Given a breakfast better than the dinner, When a trip is on a card, Then it tells where they have dinner', () => {
    const days = [
      plannedDay([breakfast({ quality: 95 }), lunch({ quality: 60 }), dinner({ quality: 70 })]),
      plannedDay([breakfast({ id: 'bakery', quality: 95 }), dinner({ id: 'osteria', quality: 50 })], {
        date: '2027-01-17',
      }),
    ];

    expect(cardLines(tripPlan(days), cityData(), t, 'en').map(({ what }) => what)).toEqual([
      'Pizzeria Beta, Trattoria Alfa',
      'Osteria Mu',
    ]);
  });
});
