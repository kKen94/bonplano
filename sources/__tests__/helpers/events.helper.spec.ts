import type { ListedPlace } from 'core';
import { describe, expect, it } from 'vitest';
import { listEvents } from '../../src/helpers/events.helper.ts';
import type { AgendaEvent, EventsFound } from '../../src/models/agenda-event.model.ts';
import { agendaEvent } from '../fixtures/agenda.fixture.ts';
import { CENTER, facts, north, TODAY } from '../fixtures/city.fixture.ts';

const DAYS = { first: TODAY, last: '2027-02-25' };

function list(agenda: readonly AgendaEvent[], places: readonly ListedPlace[] = []): EventsFound {
  return listEvents(agenda, places, facts(), DAYS);
}

/** Concerts that cost so much each, far from every other thing a test looks at. */
function concertsAt(...prices: readonly number[]): AgendaEvent[] {
  return prices.map((price, index) => agendaEvent(`other-${index.toString()}`, {}, { price, isPaid: price > 0 }));
}

function placeWithHours(
  id: string,
  km: number,
  type: 'visit' | 'breakfast',
  text: string | null,
  amount = 0,
): ListedPlace {
  const price = { amount, estimated: false, of: null, url: null, date: null };
  const reasons = {
    certainty: 'low',
    recommendedBy: [],
    criticisedBy: [],
    gemReports: 0,
    prices: [],
    knownToVisitorsFrom: [],
  } as const;
  const use = { quality: 50, reasons, price };

  return {
    id,
    name: id,
    address: null,
    website: null,
    position: north(km),
    hours: text === null ? null : { text, url: 'https://a-place.example', date: TODAY },
    foundClosed: null,
    uses: [type === 'visit' ? { ...use, type, categories: [], minutes: 60 } : { ...use, type }],
  };
}

describe('listEvents', () => {
  it('Given a concert tonight, When the events are listed, Then it has all that a plan needs', () => {
    expect(list([agendaEvent('7', { title: ' A concert ' })])).toEqual({
      events: [
        {
          id: 'agenda-7',
          name: 'A concert',
          url: 'https://agenda.example/events/7',
          address: 'The Hall, Via Roma 1',
          position: CENTER,
          categories: ['concert'],
          price: {
            amount: 20,
            estimated: false,
            of: null,
            url: 'https://agenda.example/events/7',
            date: TODAY,
          },
          quality: 50,
          times: [{ date: TODAY, from: 1260, to: 1380 }],
          endEstimated: true,
        },
      ],
      exhibitions: [],
    });
  });

  it('Given a show without a list of its days, When it is listed, Then they are the ones in its text', () => {
    const text = 'Dal 15 al 17 gennaio 2027 - feriali ore 21.00 - festivi ore 17.30';
    const show = agendaEvent(
      '1',
      { categories_1: 'spettacoli', start: '2027-01-15', end: '2027-01-17' },
      { starts: [], text },
    );

    expect(list([show]).events[0]?.times).toEqual([
      { date: '2027-01-15', from: 1260, to: 1360 },
      { date: '2027-01-16', from: 1260, to: 1360 },
      { date: '2027-01-17', from: 1050, to: 1150 },
    ]);
  });

  it('Given a list of the days of a show, When it is listed, Then what the text says does not count', () => {
    const show = agendaEvent('1', {}, { text: '27 dicembre 2026, ore 18.00: si aprono le porte' });

    expect(list([show]).events[0]?.times).toEqual([{ date: TODAY, from: 1260, to: 1380 }]);
  });

  it('Given a show that nobody can go to any more, When the events are listed, Then it is not there', () => {
    const { events } = list([agendaEvent('cancelled', {}, { isOff: true }), agendaEvent('on')]);

    expect(events.map(({ id }) => id)).toEqual(['agenda-on']);
  });

  it.each([
    ['The Hall', null, 'The Hall'],
    [null, 'Via Roma 1', 'Via Roma 1'],
    [null, null, ''],
  ])('Given the venue %s at %s, When it is listed, Then its address is "%s"', (venue, address, expected) => {
    expect(list([agendaEvent('1', { address }, { venue })]).events[0]?.address).toBe(expected);
  });

  it.each([
    ['far away', agendaEvent('1', { coordinate: { lat: north(7.1).latitude, lon: 9 } })],
    ['nowhere', agendaEvent('1', { coordinate: null })],
    ['for children', agendaEvent('1', {}, { labels: ['Musica', '0-6'] })],
    ['part of something for families', agendaEvent('1', {}, { series: ['Domeniche in famiglie'] })],
    ['on days that are not listed', agendaEvent('1', {}, { starts: [{ date: '2027-02-26', from: 1260 }] })],
    ['at an hour that nobody says', agendaEvent('1', {}, { starts: [] })],
    ['at a price that nobody says, like all the others', agendaEvent('1', {}, { price: null })],
  ])('Given an event %s, When the events are listed, Then it is left out', (_, event) => {
    expect(list([event])).toEqual({ events: [], exhibitions: [] });
  });

  it('Given an event of many days, When it is listed, Then it has the ones that are asked for', () => {
    const starts = ['2026-12-26', TODAY, '2027-02-25', '2027-02-26'].map(date => ({ date, from: 1260 }));

    expect(list([agendaEvent('1', {}, { starts })]).events[0]?.times.map(({ date }) => date)).toEqual([
      TODAY,
      '2027-02-25',
    ]);
  });

  it.each([
    ['musica', '', '', 'concert'],
    ['spettacoli', '', '', 'theatre'],
    ['incontri', '', '', 'talk'],
    ['visite-guidate', '', '', 'guided-tour'],
    ['laboratori', '', '', 'workshop'],
    ['cinema', '', '', 'cinema'],
    ['something-new', '', '', 'other'],
    [null, '', '', 'other'],
    // What the headline says is enough.
    ['musica', 'A jazz trio', '', 'jazz'],
    ['musica', 'Quartetto', '', 'classical'],
    // A word in the page is not, for what is in the life of every musician.
    ['musica', '', 'She studied piano with a pianist.', 'concert'],
    ['musica', '', 'A pianist, a violinist and Bach.', 'classical'],
    ['spettacoli', '', 'Uno spettacolo comico.', 'comedy'],
    ['spettacoli', 'Il musical', 'Uno spettacolo comico.', 'musical'],
    ['musica', 'BOYZ | Visita guidata', '', 'guided-tour'],
    ['laboratori', 'Visite guidate al museo', '', 'guided-tour'],
    ['musica', '', 'Before it there is a visita guidata.', 'concert'],
    // Only the shows can be comic, for the agenda.
    ['incontri', 'Jazz and comics', '', 'talk'],
  ])('Given "%s" with "%s" and "%s", When it is listed, Then it is %s', (category, title, text, expected) => {
    const event = agendaEvent('1', { categories_1: category, title }, { text });

    expect(list([event]).events[0]?.categories).toEqual([expected]);
  });

  it('Given a word in the description, the labels or the programme, When it is listed, Then it counts', () => {
    const events = [
      agendaEvent('1', { description: 'jazz' }),
      agendaEvent('2', {}, { labels: ['Jazz'] }),
      agendaEvent('3', {}, { series: ['Jazz in town'] }),
    ];

    expect(list(events).events.map(({ categories }) => categories)).toEqual([['jazz'], ['jazz'], ['jazz']]);
  });

  describe('prices', () => {
    it('Given a price that nobody says, When it is listed, Then it is a guess: the middle of its kind', () => {
      const unknown = agendaEvent('1', {}, { price: null, isPaid: false });
      const talks = [0, 0, 0].map((price, index) => {
        return agendaEvent(`talk-${index.toString()}`, { categories_1: 'incontri' }, { price, isPaid: false });
      });

      expect(list([unknown, ...concertsAt(0, 8, 12, 15, 30), ...talks]).events[0]).toMatchObject({
        price: { amount: 12, estimated: true, of: null, url: null, date: null },
        quality: 50,
      });
    });

    it('Given a ticket whose price nobody says, When it is guessed, Then the free ones tell nothing', () => {
      const unknown = agendaEvent('1', {}, { price: null, isPaid: true });

      expect(list([unknown, ...concertsAt(0, 0, 0, 0, 10, 12, 14, 16, 18)]).events[0]?.price.amount).toBe(14);
    });

    it('Given few events of its kind, When a price is guessed, Then the others help', () => {
      const unknown = agendaEvent('1', { categories_1: 'incontri' }, { price: null, isPaid: true });
      const talk = agendaEvent('2', { categories_1: 'incontri' }, { price: 4 });

      expect(list([unknown, talk, ...concertsAt(10, 12, 14, 16)]).events[0]?.price.amount).toBe(12);
    });

    it.each([
      ['what it usually does', 50, 20],
      // The price alone counts for half of what it says: 50 by the square root of two.
      ['half as much', 71, 10],
      ['twice as much', 35, 40],
      ['nothing', 71, 0],
    ])('Given an event that costs %s, When it is listed, Then its quality is %d', (_, quality, price) => {
      const [event] = list([
        agendaEvent('1', {}, { price, isPaid: price > 0 }),
        ...concertsAt(20, 20, 20, 20, 20, 20, 20),
      ]).events;

      expect(event?.quality).toBe(quality);
    });
  });

  describe('guided tours of a museum', () => {
    const tour = agendaEvent('1', { categories_1: 'visite-guidate' }, { price: 5, isTicketApart: true });
    const others = [20, 30].map(price => agendaEvent(`tour-${price}`, { categories_1: 'visite-guidate' }, { price }));

    it.each([
      ['a museum whose ticket is known', 12, false, [placeWithHours('the hall', 0, 'visit', null, 7)]],
      // The usual price of a tour is a better guess than a part of this one.
      ['a museum that nobody knows', 25, true, []],
    ])('Given a tour with a ticket to pay apart in %s, When it is listed, Then it costs %d', (_, ...expected) => {
      const [amount, estimated, places] = expected;

      expect(list([tour, ...others], places).events[0]?.price).toMatchObject({ amount, estimated });
    });
  });

  describe('exhibitions', () => {
    const paintings = agendaEvent(
      '1',
      { categories_1: 'mostre', start: '2026-12-01', end: '2027-01-31' },
      { starts: [], price: 5, entry: 10, venue: 'The museum of art' },
    );

    it('Given an exhibition, When it is listed, Then it is there from its first day to its last', () => {
      expect(list([paintings])).toMatchObject({
        events: [],
        exhibitions: [
          {
            id: 'agenda-1',
            categories: ['exhibition'],
            from: '2026-12-01',
            to: '2027-01-31',
            minutes: 60,
            hours: null,
          },
        ],
      });
    });

    it.each([
      ['ended yesterday', 0, '2026-11-01', '2026-12-26'],
      ['ends today', 1, '2026-11-01', TODAY],
      ['opens on the last day', 1, '2027-02-25', '2027-05-01'],
      ['opens the day after', 0, '2027-02-26', '2027-05-01'],
    ])('Given an exhibition that %s, When it is listed, Then there are %d', (_, expected, start, end) => {
      const { record, page } = paintings;

      expect(list([{ record: { ...record, start, end }, page }]).exhibitions).toHaveLength(expected);
    });

    it('Given an exhibition with guided tours, When it is listed, Then it is still an exhibition', () => {
      const { page, record } = paintings;
      const { events, exhibitions } = list([
        { page, record: { ...record, description: 'Visite guidate la domenica' } },
      ]);

      expect([events.length, exhibitions.length]).toEqual([0, 1]);
    });

    it.each([
      ['no last day', null],
      ['the same last day', TODAY],
    ])('Given something of one day among the exhibitions, with %s, When it is listed, Then it is a tour', (_, end) => {
      const tour = agendaEvent('1', { categories_1: 'mostre', end });

      expect(list([tour])).toMatchObject({ events: [{ categories: ['guided-tour'] }], exhibitions: [] });
    });

    it.each([
      ['inside a museum', 'Tu-Su 10:00-19:00', [placeWithHours('museum', 0.05, 'visit', 'Tu-Su 10:00-19:00')]],
      [
        'near two of them',
        'Mo-Su 09:00-18:00',
        [
          placeWithHours('museum', 0.05, 'visit', 'Tu-Su 10:00-19:00'),
          placeWithHours('art', 0.01, 'visit', 'Mo-Su 09:00-18:00'),
        ],
      ],
      [
        'in a museum with a café',
        'Tu-Su 10:00-19:00',
        [
          {
            ...placeWithHours('museum', 0, 'visit', 'Tu-Su 10:00-19:00'),
            uses: (['breakfast', 'visit'] as const).flatMap(type => placeWithHours('museum', 0, type, null).uses),
          },
        ],
      ],
      ['next door to one', undefined, [placeWithHours('another museum', 0.01, 'visit', 'Tu-Su 10:00-19:00')]],
      [
        'in a part of one',
        'Tu-Su 10:00-19:00',
        [placeWithHours('the garden of the museum of art', 0.01, 'visit', 'Tu-Su 10:00-19:00')],
      ],
      ['down the street from it', undefined, [placeWithHours('museum', 0.07, 'visit', 'Tu-Su 10:00-19:00')]],
      ['above a café', undefined, [placeWithHours('café', 0, 'breakfast', 'Mo-Su 07:00-20:00')]],
      ['in a museum without hours', undefined, [placeWithHours('museum', 0, 'visit', null)]],
    ])('Given an exhibition %s, When it is listed, Then its hours are %s', (_, expected, places) => {
      expect(list([paintings], places).exhibitions[0]?.hours?.text).toBe(expected);
    });

    it.each([
      ['a museum in a palace', undefined, 'Art collections - The palace, Main street 1'],
      ['a room of a palace', 'Mo-Su 09:00-18:00', 'The palace - The blue room'],
      ['a palace with its street', 'Mo-Su 09:00-18:00', 'The palace, Main street 1'],
      ['a palace whose name has a dash', 'Mo-Su 09:00-18:00', 'The-palace | The blue room'],
    ])('Given an exhibition in %s, When it is listed, Then the hours of the palace are %s', (_, expected, venue) => {
      const { page, record } = paintings;
      const palace = placeWithHours('The palace', 0.01, 'visit', 'Mo-Su 09:00-18:00');

      expect(list([{ record, page: { ...page, venue } }], [palace]).exhibitions[0]?.hours?.text).toBe(expected);
    });

    it('Given an exhibition with guided tours for less, When it is listed, Then its price is the ticket', () => {
      expect(list([paintings]).exhibitions[0]?.price).toMatchObject({ amount: 10, estimated: false });
    });

    it.each([
      ['inside a museum', 7, 'museum'],
      ['next door to one', 10, 'another museum'],
    ])('Given an exhibition without a price %s, When it is listed, Then a guess says %d', (_, amount, name) => {
      const { page, record } = paintings;
      const silent = { record: { ...record, id: '2' }, page: { ...page, entry: null } };
      const { exhibitions } = list([paintings, silent], [placeWithHours(name, 0.01, 'visit', null, 7)]);

      expect(exhibitions[1]?.price).toEqual({ amount, estimated: true, of: null, url: null, date: null });
    });
  });
});
