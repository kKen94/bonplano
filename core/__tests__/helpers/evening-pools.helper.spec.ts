import { describe, expect, it } from 'vitest';
import { buildPools } from '../../src/helpers/evening-pools.helper.ts';
import { bar, charge, concert, dinner, offer, request, span, stay } from '../fixtures/evening.fixture.ts';

describe('buildPools', () => {
  it('Given an evening with everything, When its choices are collected, Then each has its cost for two', () => {
    const pools = buildPools(offer({ stays: [stay('rooms', { charges: [charge()] })] }), request());

    expect(pools.stays).toEqual([
      { choice: stay('rooms', { charges: [charge()] }), cents: 9600, quality: 80, rank: 80 },
    ]);
    expect(pools.dinners).toEqual([{ choice: dinner('dinner'), cents: 7000, quality: 80, rank: 80 }]);
    expect(pools.nightsOut).toEqual([{ choice: { event: null, bar: bar('bar') }, cents: 4000, quality: 60, rank: 60 }]);
  });

  it('Given parts that are left out, When the choices are collected, Then the only one is nothing, for free', () => {
    const nothing = { cents: 0, quality: 0, rank: 0 };

    expect(buildPools(offer(), request({ parts: [] }))).toEqual({
      stays: [{ choice: null, ...nothing }],
      dinners: [{ choice: null, ...nothing }],
      nightsOut: [{ choice: { event: null, bar: null }, ...nothing }],
      usual: { evening: 0, nightOut: 0 },
    });
  });

  it('Given places in any order, When the choices are collected, Then the best is the first', () => {
    const { stays, dinners, nightsOut } = buildPools(
      offer({
        stays: [stay('good', { quality: 50 }), stay('best', { quality: 90 })],
        dinners: [dinner('good', { quality: 50 }), dinner('best', { quality: 90 })],
        bars: [bar('good', { quality: 50 }), bar('best', { quality: 90 })],
      }),
      request(),
    );

    expect(stays.map(({ choice }) => choice?.id)).toEqual(['best', 'good']);
    expect(dinners.map(({ choice }) => choice?.id)).toEqual(['best', 'good']);
    expect(nightsOut.map(({ choice }) => choice.bar?.id)).toEqual(['best', 'good']);
  });

  it('Given places of any price, When the choices are collected, Then it is known what they usually cost', () => {
    const { usual } = buildPools(
      offer({
        stays: [60, 300, 80].map(price => stay(`s${String(price)}`, { price })),
        dinners: [20, 90, 25].map(price => dinner(`d${String(price)}`, { price })),
        bars: [5, 9].map(price => bar(`b${String(price)}`, { price })),
        events: [0, 0, 0, 30].map((price, index) => concert(`e${String(index)}`, { price })),
      }),
      request(),
    );

    // For two, 80 to sleep and 50 for dinner. To do there are things for 10, 18 and 60: the free ones do not count, and
    // neither do an event and a drink together.
    expect(usual).toEqual({ evening: 8000 + 5000 + 1800, nightOut: 1800 });
  });

  it('Given three people, When a stay is for two, Then it is left out', () => {
    const stays = [stay('for-two'), stay('for-three', { sleeps: 3 }), stay('for-six', { sleeps: 6 })];
    const pools = buildPools(offer({ stays }), request({ people: 3 }));

    expect(pools.stays.map(({ choice }) => choice?.id)).toEqual(['for-three', 'for-six']);
  });

  it('Given places somebody does not want, When the choices are collected, Then they are left out', () => {
    const pools = buildPools(
      offer({
        stays: [stay('stay'), stay('no-stay')],
        dinners: [dinner('dinner'), dinner('no-dinner')],
        bars: [bar('bar'), bar('no-bar')],
        events: [concert('no-concert')],
      }),
      request({ without: ['no-stay', 'no-dinner', 'no-bar', 'no-concert'] }),
    );

    expect(pools.stays.map(({ choice }) => choice?.id)).toEqual(['stay']);
    expect(pools.dinners.map(({ choice }) => choice?.id)).toEqual(['dinner']);
    expect(pools.nightsOut.map(({ choice }) => choice)).toEqual([{ event: null, bar: bar('bar') }]);
  });

  it.each([
    [[], ['trattoria', 'pizzeria', 'kiosk']],
    [['pizza'], ['pizzeria']],
    [
      ['pizza', 'street-food'],
      ['pizzeria', 'kiosk'],
    ],
  ] as const)('Given the kinds of dinner %j, When the choices are collected, Then they are %j', (dinnerKinds, ids) => {
    const dinners = [
      dinner('trattoria'),
      dinner('pizzeria', { kind: 'pizza' }),
      dinner('kiosk', { kind: 'street-food' }),
    ];
    const pools = buildPools(offer({ dinners }), request({ dinnerKinds }));

    expect(pools.dinners.map(({ choice }) => choice?.id)).toEqual(ids);
  });

  it('Given places known to be closed at dinner time, When the choices are collected, Then they are left out', () => {
    const dinners = [
      dinner('open', { open: [span('19:00', '21:30')] }),
      dinner('closes-too-early', { open: [span('19:00', '21:29')] }),
      dinner('closed', { open: [] }),
    ];

    expect(buildPools(offer({ dinners }), request()).dinners.map(({ choice }) => choice?.id)).toEqual(['open']);
  });

  it('Given a place without hours, When its kind is often closed, Then it is worth less than a sure one', () => {
    const dinners = [
      dinner('unknown', { open: null }),
      dinner('open', { quality: 40 }),
      dinner('closed', { open: [] }),
      // Another kind says nothing about restaurants.
      dinner('pizzeria', { kind: 'pizza', quality: 10, open: [] }),
    ];
    const pools = buildPools(offer({ dinners }), request());

    // One of the two known restaurants is open, after three places in four: 4 in 6.
    expect(pools.dinners).toEqual([
      expect.objectContaining({ choice: dinners[0], quality: expect.closeTo(80 * (4 / 6), 10) as number }),
      expect.objectContaining({ choice: dinners[1], quality: 40 }),
    ]);
  });

  it.each([
    // Of the three bars with known hours one is open then, or two, after three places in four.
    ['after a dinner', request(), 4 / 7],
    ['at the start of an evening without a dinner', request({ parts: ['night-out'] }), 5 / 7],
  ])('Given a bar without hours, When the drink is %s, Then its chance is the one at that time', (_, asked, chance) => {
    const bars = [
      bar('unknown', { quality: 100, open: null }),
      bar('late', { quality: 1, open: [span('21:00', '26:00')] }),
      ...['early', 'as-early'].map(id => bar(id, { quality: 1, open: [span('18:00', '22:00')] })),
    ];
    const [first] = buildPools(offer({ bars }), asked).nightsOut;

    expect(first?.choice.bar?.id).toBe('unknown');
    expect(first?.quality).toBeCloseTo(100 * chance, 10);
  });

  it('Given a public holiday, When a place does not say what it does, Then it is worth less than one that does', () => {
    const city = {
      dinners: [dinner('silent', { maybeClosed: true }), dinner('open', { quality: 70 })],
      bars: [bar('silent', { quality: 80, maybeClosed: true }), bar('open', { quality: 70 })],
    };
    const { dinners, nightsOut } = buildPools(offer(city), request());

    expect(dinners.map(({ choice, quality }) => [choice?.id, quality])).toEqual([
      ['open', 70],
      ['silent', 60],
    ]);
    expect(nightsOut.map(({ choice, quality }) => [choice.bar?.id, quality])).toEqual([
      ['open', 70],
      ['silent', 60],
    ]);
  });

  // With three places in four before anybody looks, six that are closed make 3 in 10, and seven make 3 in 11.
  it.each([
    ['six', 6, true],
    ['seven', 7, false],
  ])('Given %s places that are closed, When one has no hours, Then it is there: %#', (_, count, isThere) => {
    const closed = Array.from({ length: count }, (__, index) => `closed-${index}`);
    const { dinners, nightsOut } = buildPools(
      offer({
        dinners: [dinner('unknown', { open: null }), ...closed.map(id => dinner(id, { open: [] }))],
        bars: [bar('unknown', { open: null }), ...closed.map(id => bar(id, { open: [] }))],
      }),
      request(),
    );

    expect(dinners.map(({ choice }) => choice?.id)).toEqual(isThere ? ['unknown'] : []);
    expect(nightsOut.some(({ choice }) => choice.bar?.id === 'unknown')).toBe(isThere);
  });

  describe('Given an event and two bars', () => {
    const [event, wine] = [concert('concert', { quality: 70 }), bar('wine', { quality: 80 })];
    const beer = bar('beer', { quality: 10, categories: ['beer', 'food'] });

    it('When the nights out are collected, Then there is each alone and the event with each bar', () => {
      const { nightsOut } = buildPools(offer({ bars: [wine, beer], events: [event] }), request());

      // An event is worth 20 more because it happens only that evening, and a second stop adds a tenth of the lesser one.
      expect(nightsOut).toEqual([
        { choice: { event, bar: wine }, cents: 8000, quality: 98, rank: 98 },
        { choice: { event, bar: beer }, cents: 8000, quality: 91, rank: 91 },
        { choice: { event, bar: null }, cents: 4000, quality: 90, rank: 90 },
        { choice: { event: null, bar: wine }, cents: 4000, quality: 80, rank: 80 },
        { choice: { event: null, bar: beer }, cents: 4000, quality: 10, rank: 10 },
      ]);
    });

    it.each([
      ['bars', { barCategories: ['food', 'cocktails'] }, ['concert+beer', 'concert', 'beer']],
      ['events', { eventCategories: ['theatre'] }, ['wine', 'beer']],
    ])('When somebody chooses the %s, Then the others are left out', (_, liked, expected) => {
      const { nightsOut } = buildPools(offer({ bars: [wine, beer], events: [event] }), request(liked));
      const names = nightsOut.map(({ choice }) => [choice.event?.id, choice.bar?.id].filter(Boolean).join('+'));

      expect(names).toEqual(expected);
    });
  });
});
