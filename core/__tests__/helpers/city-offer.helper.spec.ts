import { describe, expect, it } from 'vitest';
import { eveningOffer, tripOffer } from '../../src/helpers/city-offer.helper.ts';
import {
  BAR,
  BREAKFAST,
  city,
  cityFiles,
  EPIPHANY,
  hours,
  listedEvent,
  listedExhibition,
  listedPlace,
  listedPrice,
  listedStay,
  MEAL,
  SATURDAY,
  SUNDAY,
  VISIT,
} from '../fixtures/city-files.fixture.ts';
import { away, charge, span } from '../fixtures/evening.fixture.ts';

describe('eveningOffer', () => {
  it('Given a place for meals, When an evening is prepared, Then one can have dinner there at the price of dinner', () => {
    const files = cityFiles({ places: [listedPlace('trattoria', [MEAL], { position: away(3) })] });

    expect(eveningOffer(files, SATURDAY).dinners).toEqual([
      {
        type: 'dinner',
        id: 'trattoria',
        position: away(3),
        quality: 80,
        price: 35,
        priceEstimated: false,
        charges: [],
        open: [span('08:00', '23:00')],
        maybeClosed: false,
        kind: 'restaurant',
        cuisine: 'regional',
      },
    ]);
  });

  it('Given a place that is known for its lunch alone, When an evening is prepared, Then nobody has dinner there', () => {
    const files = cityFiles({ places: [listedPlace('canteen', [{ ...MEAL, dinner: null }])] });

    expect(eveningOffer(files, SATURDAY).dinners).toEqual([]);
  });

  it('Given a pizzeria that is also a good trattoria, When an evening is prepared, Then it is there as both', () => {
    const uses = [MEAL, { ...MEAL, kind: 'pizza', cuisine: 'pizza' }] as const;
    const files = cityFiles({ places: [listedPlace('both', uses)] });

    expect(eveningOffer(files, SATURDAY).dinners.map(({ id, kind }) => [id, kind])).toEqual([
      ['both', 'restaurant'],
      ['both', 'pizza'],
    ]);
  });

  it('Given a bar whose price is a guess, When an evening is prepared, Then the plan knows that it is one', () => {
    const files = cityFiles({ places: [listedPlace('wine-bar', [BAR])] });

    expect(eveningOffer(files, SATURDAY).bars).toEqual([
      {
        type: 'bar',
        id: 'wine-bar',
        position: away(0),
        quality: 60,
        price: 12,
        priceEstimated: true,
        charges: [],
        open: [span('08:00', '23:00')],
        maybeClosed: false,
        categories: ['wine'],
      },
    ]);
  });

  it.each([
    ['nobody knows', null, null],
    ['nobody can read', hours('by appointment'), null],
    ['say that it is closed that day', hours('Mo-Fr 08:00-23:00'), []],
    ['say when it is open', hours('Sa 19:00-02:00'), [span('19:00', '26:00')]],
  ])('Given hours that %s, When an evening is prepared, Then the place has %j', (_, listed, open) => {
    const files = cityFiles({ places: [listedPlace('wine-bar', [BAR], { hours: listed })] });

    expect(eveningOffer(files, SATURDAY).bars.map(bar => bar.open)).toEqual([open]);
  });

  it('Given a public holiday of that city, When it is prepared, Then who says nothing of it may be closed', () => {
    const open = [span('08:00', '23:00')];
    const places = [
      listedPlace('silent', [BAR], { hours: hours('Mo-Su 08:00-23:00') }),
      listedPlace('open', [BAR], { hours: hours('Mo-Su,PH 08:00-23:00') }),
      listedPlace('closed', [BAR], { hours: hours('Mo-Su 08:00-23:00; PH off') }),
      listedPlace('unknown', [BAR], { hours: null }),
    ];

    expect(eveningOffer(cityFiles({ places }), EPIPHANY).bars).toMatchObject([
      { id: 'silent', open, maybeClosed: true },
      { id: 'open', open, maybeClosed: false },
      { id: 'closed', open: [], maybeClosed: false },
      { id: 'unknown', open: null, maybeClosed: true },
    ]);
  });

  it('Given events at different hours, When an evening is prepared, Then it has the ones from five on', () => {
    const events = [
      listedEvent('market', { times: [{ date: SATURDAY, ...span('16:59', '19:00') }] }),
      listedEvent('vespers', { times: [{ date: SATURDAY, ...span('17:00', '18:00') }] }),
      listedEvent('tomorrow', { times: [{ date: SUNDAY, ...span('21:00', '23:00') }] }),
    ];

    expect(eveningOffer(cityFiles({ events }), SATURDAY).events.map(({ id }) => id)).toEqual(['vespers']);
  });

  it('Given beds, When an evening is prepared, Then there are the ones for a single night, with what the city adds', () => {
    const stayCharges = [charge({ rates: [] })];
    const stays = [listedStay('room', { kind: 'room' }), listedStay('for-a-weekend', { minNights: 2 })];

    expect(eveningOffer(cityFiles({ city: city({ stayCharges }), stays }), SATURDAY).stays).toEqual([
      {
        type: 'stay',
        kind: 'room',
        id: 'room',
        position: away(0),
        quality: 80,
        sleeps: 2,
        price: 90,
        priceEstimated: true,
        charges: stayCharges,
      },
    ]);
  });

  it('Given a city, When an evening is prepared, Then it keeps its earliest dinner and the price of a ride', () => {
    const rideFare = { amount: 2.3, estimated: false, url: 'https://a-city.example/bus', date: '2026-12-27' };

    expect(eveningOffer(cityFiles({ city: city({ rideFare }) }), SATURDAY)).toMatchObject({
      earliestDinner: 1140,
      rideFare,
    });
  });
});

describe('tripOffer', () => {
  it('Given days, When a trip is prepared, Then each has its own hours and its own events', () => {
    const files = cityFiles({
      places: [listedPlace('museum', [VISIT], { hours: hours('Sa 10:00-19:00') })],
      events: [listedEvent('saturday-concert')],
    });
    const { days } = tripOffer(files, [SATURDAY, SUNDAY]);

    expect(days.map(({ date, events, visits }) => [date, visits.map(({ open }) => open), events.length])).toEqual([
      [SATURDAY, [[span('10:00', '19:00')]], 1],
      [SUNDAY, [[]], 0],
    ]);
  });

  it('Given a place with more than one use, When a trip is prepared, Then it is in every list it belongs to', () => {
    const files = cityFiles({ places: [listedPlace('everything', [BREAKFAST, MEAL, BAR, VISIT])] });
    const [day] = tripOffer(files, [SATURDAY]).days;

    expect(day).toMatchObject({
      breakfasts: [{ type: 'breakfast', id: 'everything', price: 4, quality: 70 }],
      visits: [{ type: 'visit', id: 'everything', price: 6, minutes: 90, categories: ['museum'], passing: false }],
      lunches: [{ type: 'lunch', id: 'everything', price: 15, kind: 'restaurant', cuisine: 'regional' }],
      dinners: [{ type: 'dinner', id: 'everything', price: 35 }],
      bars: [{ type: 'bar', id: 'everything', price: 12 }],
    });
  });

  it('Given an event twice in one day, When a trip is prepared, Then one can go to either', () => {
    const times = [
      { date: SATURDAY, ...span('11:00', '12:00') },
      { date: SATURDAY, ...span('16:00', '17:00') },
    ];
    const files = cityFiles({ events: [listedEvent('tour', { times, price: listedPrice(5) })] });

    expect(tripOffer(files, [SATURDAY]).days[0]?.events).toEqual(
      times.map(({ from, to }) => ({
        type: 'event',
        id: 'tour',
        position: away(0),
        quality: 50,
        price: 5,
        priceEstimated: false,
        charges: [],
        categories: ['concert'],
        time: { from, to },
        endEstimated: true,
      })),
    );
  });

  it.each([
    ['the day before it opens', '2026-11-30', 0],
    ['its first day', '2026-12-01', 1],
    ['its last day', '2027-02-28', 1],
    ['the day after it closes', '2027-03-01', 0],
  ])('Given an exhibition, When a trip is on %s (%s), Then it has %d of them', (_, date, expected) => {
    const files = cityFiles({ exhibitions: [listedExhibition('paintings')] });

    expect(tripOffer(files, [date]).days[0]?.visits).toHaveLength(expected);
  });

  it('Given an exhibition with its hours, When a trip is prepared, Then it is a visit that will not be there for long', () => {
    const files = cityFiles({ exhibitions: [listedExhibition('paintings', { hours: hours('Sa 10:00-19:00') })] });

    expect(tripOffer(files, [SATURDAY]).days[0]?.visits).toEqual([
      {
        type: 'visit',
        id: 'paintings',
        position: away(0),
        quality: 50,
        price: 20,
        priceEstimated: false,
        charges: [],
        open: [span('10:00', '19:00')],
        maybeClosed: false,
        categories: ['exhibition'],
        minutes: 60,
        passing: true,
      },
    ]);
  });

  it('Given three days, When a trip is prepared, Then there are the beds for two nights', () => {
    const stays = [1, 2, 3].map(minNights => listedStay(`from-${String(minNights)}`, { minNights }));
    const { stays: offered } = tripOffer(cityFiles({ stays }), ['2027-01-15', SATURDAY, SUNDAY]);

    expect(offered.map(({ id }) => id)).toEqual(['from-1', 'from-2']);
  });

  it('Given a city, When a trip is prepared, Then it keeps its times and the price of a ride', () => {
    const { times } = city();

    expect(tripOffer(cityFiles(), [SATURDAY])).toMatchObject({ times, rideFare: null });
  });
});
