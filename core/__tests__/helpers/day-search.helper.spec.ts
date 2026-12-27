import { describe, expect, it } from 'vitest';
import { bestDay, dayWith } from '../../src/helpers/day-search.helper.ts';
import type { DayPart } from '../../src/models/day-part.model.ts';
import type { DayTask, PricedPart } from '../../src/models/day-task.model.ts';
import type { DayChoice } from '../../src/models/trip-choices.model.ts';
import type { DayDraft } from '../../src/models/trip-draft.model.ts';
import { at, away, bar, concert, dinner, span } from '../fixtures/evening.fixture.ts';
import { breakfast, choice, lunch, tripOffer, visit } from '../fixtures/trip.fixture.ts';

const { times } = tripOffer();

/** A part of the day with these places: each is worth its points, as if money did not matter. */
function part(name: DayPart, choices: readonly DayChoice[], changes: Partial<PricedPart> = {}): PricedPart {
  const priced = choices.map(one => ({ choice: one, worth: one.base + one.quality }));

  return {
    part: name,
    time: times[name],
    choices: priced.sort((a, b) => b.worth - a.worth),
    lossIfFree: 0,
    limit: Number.POSITIVE_INFINITY,
    ...changes,
  };
}

/** A day of somebody who does not sleep there, and has money for anything. */
function task(parts: readonly PricedPart[], changes: Partial<DayTask> = {}): DayTask {
  return {
    ...span('9:00', '26:00'),
    parts,
    wakeAt: null,
    sleepAt: null,
    rideCents: 460,
    rideLoss: 0,
    lossBeyond: 0,
    most: Number.POSITIVE_INFINITY,
    ...changes,
  };
}

/** The day as one would say it: "museum 10:00-11:00". */
function tell(day: DayDraft | null): string[] | null {
  const hour = (minutes: number): string =>
    `${String(Math.floor(minutes / 60))}:${String(minutes % 60).padStart(2, '0')}`;

  return day && day.stops.map(({ choice: { place }, from, to }) => `${place.id} ${hour(from)}-${hour(to)}`);
}

const MUSEUM = choice('morning', visit('museum'));
const LUNCH = choice('lunch', lunch('lunch'));
const DINNER = choice('dinner', dinner('dinner'), { minutes: 90 });
const BAR = choice('evening', bar('bar'), { minutes: 75, base: 50 });

/** So many that all the beginnings of a day that are kept differ only by the museum. */
const MUSEUMS = Array.from({ length: 10 }, (_, index) =>
  choice('morning', visit(`museum-${String(index)}`, { quality: 99 - index })),
);

/** Nobody goes without a meal. */
const MEAL = { lossIfFree: 1000 } as const;

/** A meal at one of these places. */
function mealAt(name: 'lunch' | 'dinner', places: readonly DayChoice['place'][]): PricedPart {
  const minutes = name === 'dinner' ? 90 : 60;

  return part(
    name,
    places.map(place => choice(name, place, { minutes })),
    MEAL,
  );
}

function concertAt(from: string, changes: Partial<DayChoice> = {}, position = away(0)): DayChoice {
  const time = { from: at(from), to: at(from) + 90 };

  return choice('evening', concert('concert', { time, position }), { minutes: 90, base: 50, ...changes });
}

describe('bestDay', () => {
  it('Given some places for each part, When a day is put together, Then it has the best of each, in order', () => {
    const others = [
      choice('morning', visit('small', { quality: 60 })),
      choice('lunch', lunch('poor', { quality: 10 })),
    ];
    const [small, poor] = others;
    const day = bestDay(
      task([part('morning', [MUSEUM, ...(small ? [small] : [])]), part('lunch', [LUNCH, ...(poor ? [poor] : [])])]),
    );

    expect(tell(day)).toEqual(['museum 10:00-11:00', 'lunch 13:00-14:00']);
    expect(day).toMatchObject({ points: 160, rides: 0, cents: 0 });
  });

  it('Given nothing to choose from, When a day is put together, Then it is free', () => {
    expect(bestDay(task([part('morning', []), part('lunch', [])]))).toEqual({
      stops: [],
      points: 0,
      rides: 0,
      cents: 0,
    });
    expect(bestDay(task([]))).toMatchObject({ stops: [] });
  });

  it('Given a lunch that a long visit makes impossible, When it is worth more, Then the visit gives way', () => {
    const [long, short] = [
      choice('morning', visit('long', { quality: 90 }), { minutes: 300 }),
      choice('morning', visit('short', { quality: 40 }), { minutes: 60 }),
    ];

    expect(tell(bestDay(task([part('morning', [long, short]), part('lunch', [LUNCH])])))).toEqual([
      'short 10:00-11:00',
      'lunch 13:00-14:00',
    ]);
    expect(tell(bestDay(task([part('morning', [long]), part('lunch', [{ ...LUNCH, quality: 20 }])])))).toEqual([
      'long 10:00-15:00',
    ]);
  });

  it('Given a part that is needed, When something else is worth more, Then it is not left free all the same', () => {
    const long = choice('morning', visit('long', { quality: 90 }), { minutes: 300 });
    const meal = { ...LUNCH, quality: 20 };

    expect(tell(bestDay(task([part('morning', [long]), part('lunch', [meal], { lossIfFree: 100 })])))).toEqual([
      'lunch 13:00-14:00',
    ]);
  });

  it('Given a part that nothing can fill, When it is needed, Then the rest of the day is there all the same', () => {
    const day = bestDay(task([part('morning', [MUSEUM]), part('lunch', [], MEAL)]));

    expect(tell(day)).toEqual(['museum 10:00-11:00']);
    expect(day.points).toBe(80);
  });

  it('Given places far from each other, When there is a ride, Then it takes its time and its money', () => {
    const far = choice('lunch', lunch('far', { position: away(80) }), { cents: 3000 });
    const long = { ...MUSEUM, minutes: 200 };
    const day = bestDay(task([part('morning', [long]), part('lunch', [far])]));

    // From 13:20 they wait ten minutes and go six kilometres at fifteen an hour. The first 750 metres are free.
    expect(tell(day)).toEqual(['museum 10:00-13:20', 'far 13:55-14:55']);
    expect(day).toMatchObject({ rides: 1, cents: 3460 });
    expect(day.points).toBeCloseTo(160 - 52.5, 1);
  });

  it('Given a ride that costs more than it is worth, When a day is put together, Then they stay near', () => {
    const [far, near] = [lunch('far', { position: away(31) }), lunch('near', { quality: 50 })].map(place =>
      choice('lunch', place),
    );
    const parts = [
      part('morning', [MUSEUM]),
      part(
        'lunch',
        [far, near].filter(one => one !== undefined),
      ),
    ];

    // The far one is thirty points better, and the way takes almost sixteen.
    expect(tell(bestDay(task(parts, { rideLoss: 14 })))?.at(-1)).toBe('far 13:00-14:00');
    expect(tell(bestDay(task(parts, { rideLoss: 15 })))?.at(-1)).toBe('near 13:00-14:00');
  });

  it('Given the same place at lunch and at dinner, When it is the best, Then it is there once', () => {
    const [atLunch, atDinner] = [choice('lunch', lunch('best')), choice('dinner', dinner('best'), { minutes: 90 })];
    const other = choice('dinner', dinner('other', { quality: 5 }), { minutes: 90 });

    expect(tell(bestDay(task([part('lunch', [atLunch]), part('dinner', [atDinner, other])])))).toEqual([
      'best 13:00-14:00',
      'other 20:00-21:30',
    ]);
  });

  it('Given an inn that is the only one open for dinner, When lunch there is the best too, Then lunch is elsewhere', () => {
    const dayWithLunches = (...lunches: readonly DayChoice['place'][]): string[] | null =>
      tell(bestDay(task([part('morning', MUSEUMS), mealAt('lunch', lunches), mealAt('dinner', [dinner('inn')])])));

    expect(dayWithLunches(lunch('inn'), lunch('bakery', { quality: 20 }))).toEqual([
      'museum-0 10:00-11:00',
      'bakery 13:00-14:00',
      'inn 20:00-21:30',
    ]);
    // When there is nowhere else, one of the two meals is there.
    expect(dayWithLunches(lunch('inn'))).toEqual(['museum-0 10:00-11:00', 'inn 13:00-14:00']);
  });

  it('Given two inns, the only ones open for dinner, When breakfast and lunch are there, Then one is elsewhere', () => {
    const breakfasts = [breakfast('inn'), breakfast('bakery', { quality: 20 })];
    const late = dinner('late', { quality: 99, open: [span('23:00', '26:00')] });
    const parts = [
      part(
        'breakfast',
        breakfasts.map(one => choice('breakfast', one)),
      ),
      part('morning', MUSEUMS),
      mealAt('lunch', [lunch('other-inn'), lunch('bar', { quality: 20 })]),
      mealAt('dinner', [late, dinner('inn', { quality: 90 }), dinner('other-inn', { quality: 70 })]),
    ];

    expect(tell(bestDay(task(parts)))).toEqual([
      'bakery 9:00-10:00',
      'museum-0 10:00-11:00',
      'other-inn 13:00-14:00',
      'inn 20:00-21:30',
    ]);
  });

  it('Given two places for both meals, When the best lunch leaves a poor dinner, Then they swap', () => {
    const parts = [
      part('morning', MUSEUMS),
      mealAt('lunch', [lunch('first', { quality: 99 }), lunch('second', { quality: 60 })]),
      mealAt('dinner', [dinner('first', { quality: 95 }), dinner('second', { quality: 0 })]),
    ];

    expect(tell(bestDay(task(parts)))?.slice(1)).toEqual(['second 13:00-14:00', 'first 20:00-21:30']);
  });

  it('Given seven visits that leave no time for lunch, When an eighth does, Then it is found all the same', () => {
    const long = Array.from({ length: 7 }, (_, index) =>
      choice('morning', visit(`long-${String(index)}`, { quality: 99 - index }), { minutes: 300 }),
    );
    const visits = [...long, choice('morning', visit('short', { quality: 40 }))];

    expect(tell(bestDay(task([part('morning', visits), part('lunch', [LUNCH], MEAL)])))).toEqual([
      'short 10:00-11:00',
      'lunch 13:00-14:00',
    ]);
  });

  it('Given two places that look alike, When another is a little worse, Then the day has both kinds', () => {
    const styles = ['visit/museum'];
    const [first, second] = [
      choice('morning', visit('museum'), { styles }),
      choice('afternoon', visit('other-museum', { position: away(5) }), { styles }),
    ];
    const garden = (quality: number): DayChoice =>
      choice('afternoon', visit('garden', { position: away(5), quality }), { styles: ['visit/outdoors'] });
    const dayWithGarden = (quality: number): string[] | null =>
      tell(bestDay(task([part('morning', [first]), part('afternoon', [second, garden(quality)])])));

    // The second museum of a day is worth 25 less.
    expect(dayWithGarden(56)?.at(-1)).toBe('garden 15:30-16:30');
    expect(dayWithGarden(54)?.at(-1)).toBe('other-museum 15:30-16:30');
  });

  describe('Given an evening', () => {
    const evening = (choices: readonly DayChoice[], changes: Partial<DayTask> = {}): DayDraft =>
      bestDay(task([part('dinner', [DINNER], MEAL), part('evening', choices)], changes));

    it('When there is only a bar, Then the drink is right after dinner', () => {
      const near = { ...BAR, place: bar('bar', { position: away(7) }) };

      expect(tell(evening([near]))).toEqual(['dinner 20:00-21:30', 'bar 21:40-22:55']);
      expect(evening([near]).points).toBe(80 + 110);
    });

    it('When nobody asks for a dinner, Then the drink is when people go out', () => {
      expect(tell(bestDay(task([part('evening', [BAR])])))).toEqual(['bar 21:30-22:45']);
    });

    it.each([
      ['22:00', 0],
      ['22:30', 6],
      ['23:00', 12],
    ])('When a concert starts at %s, Then only the wait beyond half an hour counts', (from, loss) => {
      expect(evening([concertAt(from)]).points).toBeCloseTo(80 + 110 - loss, 10);
    });

    it('When there are a concert and a bar, Then the worse of the two adds a tenth of what it is worth', () => {
      const day = evening([concertAt('22:00', { quality: 90 }), BAR]);

      expect(tell(day)).toEqual(['dinner 20:00-21:30', 'concert 22:00-23:30', 'bar 23:30-24:45']);
      // Dinner, something to do, the concert and a tenth of 60.
      expect(day.points).toBeCloseTo(80 + 50 + 90 + 6, 10);
    });

    it('When the bar is better than the concert, Then the points are the same as the other way round', () => {
      const day = evening([concertAt('22:00', { quality: 40 }), BAR]);

      expect(day.points).toBeCloseTo(80 + 50 + 60 + 4, 10);
    });

    it('When there are two bars or two concerts, Then one is enough', () => {
      const wine = { ...BAR, place: bar('wine') };
      const late = { ...concertAt('24:00'), place: concert('late', { time: span('24:00', '25:30') }) };

      expect(evening([BAR, wine]).stops).toHaveLength(2);
      expect(evening([concertAt('22:00'), late]).stops).toHaveLength(2);
    });

    it.each([
      // From half past nine: a drink of 75 minutes, one of 60 and one of 45, and then there is no time for it.
      ['22:45', ['bar 21:30-22:45', 'concert 22:45-24:15']],
      ['22:30', ['bar 21:30-22:30', 'concert 22:30-24:00']],
      ['22:28', ['bar 21:30-22:25', 'concert 22:28-23:58']],
      ['22:15', ['bar 21:30-22:15', 'concert 22:15-23:45']],
      ['22:14', ['concert 22:14-23:44']],
    ])('When a concert starts at %s, Then the drink before it is as long as it can be', (from, expected) => {
      // After the concert the bar is closed.
      const place = bar('bar', { open: [span('18:00', '23:00')] });

      expect(tell(evening([concertAt(from, { quality: 90 }), { ...BAR, place }]))?.slice(1)).toEqual(expected);
    });

    it.each([
      ['21:15', 'dinner 19:45-21:15', 3],
      ['21:14', 'dinner 19:40-21:10', 4],
      ['20:30', 'dinner 19:00-20:30', 12],
    ])('When a concert starts at %s, Then dinner is earlier, and it costs a little', (from, expected, loss) => {
      const day = evening([concertAt(from)]);

      expect(tell(day)?.[0]).toBe(expected);
      expect(day.points).toBeCloseTo(80 + 110 - loss, 10);
    });

    it('When dinner would be too early for the city, Then the concert is left out', () => {
      expect(tell(evening([concertAt('20:29')]))).toEqual(['dinner 20:00-21:30']);
    });

    it('When the restaurant opens too late for it, Then the concert is left out', () => {
      const place = dinner('dinner', { open: [span('19:45', '24:00')] });
      const parts = [
        part('dinner', [{ ...DINNER, place }], MEAL),
        part('evening', [concertAt('21:00', { quality: 90 })]),
      ];

      // Dinner would have to start at half past seven.
      expect(tell(bestDay(task(parts)))).toEqual(['dinner 20:00-21:30']);
    });

    it.each([
      [71, 'bar'],
      [73, 'concert'],
    ])('When dinner an hour earlier is for a concert worth %i, Then what it takes is weighed', (quality, expected) => {
      // The drink is worth 60, and the concert 12 less than it is: after it, the bar is about to close.
      const place = bar('bar', { open: [span('18:00', '23:00')] });
      const day = evening([concertAt('20:30', { quality }), { ...BAR, place }]);

      expect(day.stops.at(-1)?.choice.place.id).toBe(expected);
    });

    it('When a concert starts right after dinner and ends after they have to leave, Then it is left out', () => {
      expect(tell(evening([concertAt('21:30')], { to: at('22:59') }))).toEqual(['dinner 20:00-21:30']);
      expect(tell(evening([concertAt('21:30')], { to: at('23:00') }))).toHaveLength(2);
    });

    it.each([
      ['a dear concert', 4000, 2000],
      ['a dear bar', 2000, 4000],
    ])('When there is %s, Then what the two take together counts once', (_, first, second) => {
      const choices = [concertAt('22:00', { quality: 90, cents: first }), { ...BAR, cents: second }];
      const stopsWith = (lossBeyond: number): number =>
        bestDay(task([part('evening', choices, { limit: 3000 })], { lossBeyond })).stops.length;

      // Alone, they go 1000 beyond the limit. Together 3000: it is 2000 more, for the 6 points that the drink adds.
      expect(stopsWith(0.0029)).toBe(2);
      expect(stopsWith(0.0031)).toBe(1);
    });

    it('When dinner cannot be earlier because of what is before it, Then the concert is left out', () => {
      const long = choice('afternoon', visit('museum'), { minutes: 270 });
      const parts = [
        part('afternoon', [long], { lossIfFree: 1000 }),
        part('dinner', [DINNER], MEAL),
        part('evening', [concertAt('21:15')]),
      ];

      expect(tell(bestDay(task(parts)))).toEqual(['museum 15:30-20:00', 'dinner 20:00-21:30']);
    });

    it('When a concert in the evening is during the visit of the afternoon, Then nothing gives way to it', () => {
      const long = choice('afternoon', visit('museum'), { minutes: 270 });

      expect(tell(bestDay(task([part('afternoon', [long]), part('evening', [concertAt('19:30')])])))).toEqual([
        'concert 19:30-21:00',
      ]);
    });

    it.each([
      [30, ['dinner', 'bar']],
      [31, ['dinner']],
    ])('When the bar is %d minutes from dinner, Then nobody crosses the city for a drink', (minutes, expected) => {
      const day = evening([{ ...BAR, place: bar('bar', { position: away(minutes) }) }]);

      expect(day.stops.map(({ choice: { place } }) => place.id)).toEqual(expected);
    });

    it('When there is no dinner, Then somebody can cross the city for a drink', () => {
      const parts = [part('afternoon', [choice('afternoon', visit('museum'))]), part('evening', [BAR])];
      const far = parts.map(one => ({
        ...one,
        choices: one.choices.map(({ choice: other, worth }) => ({
          worth,
          choice: other === BAR ? { ...BAR, place: bar('bar', { position: away(40) }) } : other,
        })),
      }));

      expect(bestDay(task(far))).toMatchObject({ rides: 1, stops: [{}, {}] });
    });
  });

  describe('Given somebody who sleeps there', () => {
    const [near, far] = [away(-10), away(-40)];

    it.each([
      ['they wake up and go back to sleep near it', near, near, 0, 0],
      ['they wake up far from it and leave', far, null, 1, 11.25],
      ['they arrive from elsewhere and sleep far from it', null, far, 1, 11.25],
      ['they sleep far from it twice', far, far, 2, 22.5],
    ])('When %s, Then the ways to go and to come back count', (_, wakeAt, sleepAt, rides, loss) => {
      const day = bestDay(task([part('morning', [MUSEUM])], { wakeAt, sleepAt }));

      // They leave early enough to be there when the visit starts.
      expect(tell(day)).toEqual(['museum 10:00-11:00']);
      expect(day).toMatchObject({ rides, cents: rides * 460 });
      expect(day.points).toBeCloseTo(80 - loss, 1);
    });

    it('When the ride back is not worth it, Then the evening is nearer to the stay', () => {
      const bars = [
        { ...BAR, place: bar('good') },
        { ...BAR, quality: 40, place: bar('near', { position: away(-5) }) },
      ];
      // The good one is 35 minutes away, and the other thirty. It is twenty points better.
      const bed = away(-35);
      const barWith = (rideLoss: number): string | undefined =>
        bestDay(task([part('evening', bars)], { sleepAt: bed, rideLoss })).stops[0]?.choice.place.id;

      expect(barWith(17)).toBe('good');
      expect(barWith(19)).toBe('near');
    });
  });

  describe('Given a day that can only cost so much', () => {
    const [cheap, dear] = [1000, 3000].map(cents =>
      choice('lunch', lunch(cents === 1000 ? 'cheap' : 'dear', { quality: cents / 40 }), { cents }),
    ) as [DayChoice, DayChoice];
    const museum = { ...MUSEUM, cents: 1500 };
    const dayFor = (most: number, lossIfFree: number): string[] | null =>
      tell(bestDay(task([part('morning', [museum]), part('lunch', [cheap, dear], { lossIfFree })], { most })));

    it.each([
      [4500, 1000, ['museum 10:00-11:00', 'dear 13:00-14:00']],
      [4499, 1000, ['museum 10:00-11:00', 'cheap 13:00-14:00']],
      [2500, 1000, ['museum 10:00-11:00', 'cheap 13:00-14:00']],
      // The money for the lunch they need is kept from the start.
      [2499, 1000, ['cheap 13:00-14:00']],
      [2499, 0, ['museum 10:00-11:00']],
      [999, 1000, []],
    ])('When it is %d cents and lunch is worth %d more, Then it is within that', (most, lossIfFree, expected) => {
      expect(dayFor(most, lossIfFree)).toEqual(expected);
    });

    it('When a drink would be nice too, Then nobody keeps money for it', () => {
      const parts = [part('lunch', [dear], MEAL), part('evening', [{ ...BAR, cents: 2000 }])];

      expect(tell(bestDay(task(parts, { most: 4000 })))).toEqual(['dear 13:00-14:00']);
    });

    it('When many dear lunches would leave nothing for dinner, Then the cheap one is found', () => {
      const lunches = Array.from({ length: 10 }, (_, index) => ({ ...dear, place: lunch(`dear-${String(index)}`) }));
      const parts = [part('lunch', [...lunches, cheap], MEAL), part('dinner', [{ ...DINNER, cents: 2000 }], MEAL)];

      expect(tell(bestDay(task(parts, { most: 3000 })))).toEqual(['cheap 13:00-14:00', 'dinner 20:00-21:30']);
    });

    it('When a ride would go beyond it, Then they stay near', () => {
      const far = { ...dear, place: lunch('far', { position: away(40) }) };
      const dayOf = (most: number): DayDraft =>
        bestDay(task([part('morning', [museum]), part('lunch', [far])], { most }));

      expect(dayOf(4960).stops).toHaveLength(2);
      expect(dayOf(4959).stops).toHaveLength(1);
    });
  });
});

describe('dayWith', () => {
  const whole = task([part('morning', []), part('lunch', []), part('dinner', []), part('evening', [])], {
    wakeAt: away(-10),
    sleepAt: away(-40),
  });

  it('Given some stops, When a day is made of them, Then it is the same that a search would find', () => {
    const stops = [MUSEUM, LUNCH, DINNER, BAR];
    const found = bestDay({
      ...whole,
      parts: [part('morning', [MUSEUM]), part('lunch', [LUNCH]), part('dinner', [DINNER]), part('evening', [BAR])],
    });

    expect(dayWith(stops, whole)).toEqual(found);
    expect(tell(found)).toHaveLength(4);
  });

  it('Given no stops, When a day is made of them, Then it is free, and nobody goes anywhere', () => {
    expect(dayWith([], whole)).toEqual({ stops: [], points: 0, rides: 0, cents: 0 });
  });

  it.each([
    ['of a part that is not there', [choice('afternoon', visit('garden'))]],
    ['that there is no time for', [DINNER, concertAt('20:00')]],
    ['of which one is not possible, and another is', [DINNER, concertAt('20:00'), BAR]],
    ['that are the same place', [LUNCH, choice('dinner', dinner('lunch'))]],
  ])('Given stops %s, When a day is made of them, Then it cannot be', (_, stops) => {
    expect(dayWith(stops, whole)).toBeNull();
  });
});
