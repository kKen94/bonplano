import type { ListedPlace, PlaceUse, TripPlace } from 'core';
import { factsOfStay, factsOfStop, ratingOf } from '@/helpers/stop-facts.helper';
import i18n from '@/i18n';
import type { StopFacts } from '@/models/stop-facts.model';
import {
  ATTIC,
  BEERS,
  CAFE,
  EVERYTHING,
  FLAT,
  PARK,
  SUSHI,
  TRATTORIA,
  because,
  guess,
  voice,
} from '../fixtures/city.fixture';
import { bar, breakfast, dinner, event, lunch, visit } from '../fixtures/plans.fixture';
import { cityData } from '../fixtures/question.fixture';

const { t } = i18n;

/** What is said of a stop, in a city with some places changed. */
function factsOf(place: TripPlace, ...changed: readonly ListedPlace[]): StopFacts {
  return factsOfStop(place, cityData({ ...EVERYTHING, places: [...EVERYTHING.places, ...changed] }), t, 'en');
}

const textsOf = ({ facts }: StopFacts): string[] => facts.map(({ text }) => text);

/** The bar of the tests, with other reasons to be there. */
function beersBecause(reasons: Partial<PlaceUse['reasons']>): ListedPlace {
  return { ...BEERS, uses: BEERS.uses.map(use => ({ ...use, reasons: because(reasons) })) };
}

describe('what there is to say of a place', () => {
  it('Given a trattoria, When somebody wants to know why, Then every fact is there, with its page and its day', () => {
    expect(factsOf(dinner())).toEqual({
      facts: [
        { text: 'Via Alfa 1' },
        { text: '€30 each, from the prices of menus.example in October 2026' },
        { text: 'Open 08:00–00:00' },
      ],
      caution: null,
      reasons: [
        { text: '2 guides recommend it' },
        { text: 'What they praise:', said: 'tagliatelle, lasagne' },
        { text: 'A whole meal was €28, and usually €32 elsewhere.' },
        { text: '€9.50 instead of the usual €12 for:', said: 'tagliatelle' },
      ],
      sources: [
        { label: 'a-guide.example, March 14, 2026', url: 'https://www.a-guide.example/a-page' },
        { label: 'another-guide.example', url: 'https://www.another-guide.example/a-page' },
        { label: 'menus.example, October 5, 2026', url: 'https://www.menus.example/prices' },
        { label: 'a-guide.example, March 14, 2026', url: 'https://a-guide.example' },
        { label: 'hours.example, December 20, 2026', url: 'https://hours.example/page' },
      ],
      links: [
        { label: 'See it on the map', url: 'https://www.openstreetmap.org/?mlat=45&mlon=9#map=18/45/9' },
        { label: 'Its website', url: 'https://trattoria-alfa.example' },
      ],
    });
  });

  it('Given lunch where one could have dinner, When its price is said, Then it is the one of lunch', () => {
    expect(textsOf(factsOf(lunch({ id: 'trattoria', kind: 'restaurant' })))).toContain(
      '€18 each, from the prices of menus.example in October 2026',
    );
  });

  it('Given somewhere for two things, When it is explained, Then each has its own price', () => {
    expect(textsOf(factsOf(breakfast()))[0]).toBe('€4 each, from the prices of menus.example in October 2026');
    expect(textsOf(factsOf(bar({ id: CAFE.id })))[0]).toBe(
      '€10 each, from the prices of menus.example in October 2026',
    );
  });

  it('Given what nobody knows, When it is explained, Then the app says that it does not know', () => {
    expect(factsOf(dinner({ id: SUSHI.id, open: null }))).toMatchObject({
      facts: [
        { text: '€33 each is an estimate: no page says the price.' },
        { text: 'I do not know its hours: check before you go.' },
      ],
      sources: [{ label: 'a-guide.example, March 14, 2026' }],
      links: [{ label: 'See it on the map' }],
    });
  });

  it('Given a price without its page, When it is said, Then it is the price alone', () => {
    const [use] = BEERS.uses;
    const price = { amount: 8.5, estimated: false, of: null, url: null, date: null };
    const beers = { ...BEERS, uses: use === undefined || use.type === 'meal' ? [] : [{ ...use, price }] };

    expect(textsOf(factsOf(bar({ id: BEERS.id }), beers))[0]).toBe('€8.50 each');
  });

  it('Given a park, When it is explained, Then nobody is told that it costs nothing twice', () => {
    expect(textsOf(factsOf(visit({ id: 'park', open: null })))).toEqual([
      'I do not know its hours: check before you go.',
    ]);
  });

  it('Given a church that nobody says is free, When it is explained, Then the app says that it usually is', () => {
    const church = { ...PARK, uses: PARK.uses.map(use => ({ ...use, price: guess(0) })) } as ListedPlace;

    expect(textsOf(factsOf(visit({ id: PARK.id, open: null }), church))).toEqual([
      'No page says what it costs: places like this are usually free.',
      'I do not know its hours: check before you go.',
    ]);
  });

  it.each([
    [{ people: 1, last: '2027-01-12' }, 'One person found it closed on January 12: check before you go.'],
    [{ people: 3, last: '2027-01-12' }, '3 people found it closed, the last one on January 12: check before you go.'],
  ])('Given a place that was found closed (%j), When it is explained, Then it says: %s', (foundClosed, expected) => {
    expect(factsOf(bar({ id: BEERS.id }), { ...BEERS, foundClosed }).caution).toBe(expected);
  });

  it('Given a public holiday, When somewhere does not say what it does then, Then the reader knows it', () => {
    const open = [{ from: 1140, to: 1380 }];

    expect(textsOf(factsOf(dinner({ open, maybeClosed: true })))).toContain(
      'Public holiday: it does not say whether it opens. Usually 19:00–23:00: check before you go.',
    );
    expect(textsOf(factsOf(dinner({ open: null, maybeClosed: true })))).toContain(
      'I do not know its hours: check before you go.',
    );
  });

  it('Given somewhere open twice a day, When its hours are said, Then there are both', () => {
    const open = [
      { from: 720, to: 870 },
      { from: 1140, to: 1380 },
    ];

    expect(textsOf(factsOf(dinner({ open })))).toContain('Open 12:00–14:30, 19:00–23:00');
  });

  it('Given people who live there, guides against it and guides for visitors, When it is explained, Then all are there', () => {
    const beers = beersBecause({
      recommendedBy: [],
      criticisedBy: [voice('a-guide.example', { opinion: 'against' })],
      gemReports: 2,
      knownToVisitorsFrom: ['visitors.example', 'tourists.example'],
    });

    const { reasons, sources } = factsOf(bar({ id: BEERS.id }), beers);

    expect(reasons).toEqual([
      { text: '2 people who live there recommend it' },
      { text: '1 guide advises against it' },
      { text: 'Guides for visitors name it too: visitors.example, tourists.example.' },
    ]);
    expect(sources.map(({ label }) => label)).toContain('a-guide.example, March 14, 2026');
  });

  it('Given prices like the ones elsewhere, When a place is explained, Then they are not a reason to be there', () => {
    const price = { item: 'a beer', amount: 5, usual: 5, url: 'https://menus.example', date: '2026-10-05' };
    const beers = beersBecause({ prices: [price, { ...price, item: 'a cider', usual: 6 }] });

    const { reasons } = factsOf(bar({ id: BEERS.id }), beers);

    expect(reasons.filter(({ text }) => text.includes('usual'))).toEqual([
      { text: '€5 instead of the usual €6 for:', said: 'a cider' },
    ]);
  });

  it('Given a place that is not listed for that, When it is explained, Then there is only what is sure', () => {
    // It is a trattoria, and somebody would have breakfast there.
    expect(factsOf(breakfast({ id: TRATTORIA.id }))).toMatchObject({
      facts: [{ text: 'Via Alfa 1' }, { text: 'Open 08:00–00:00' }],
      reasons: [],
      sources: [{ label: 'hours.example, December 20, 2026' }],
    });
  });
});

describe('what there is to say of an event', () => {
  it('Given a concert that nobody says when it ends, When it is explained, Then it says so', () => {
    expect(factsOf(event())).toEqual({
      facts: [
        { text: 'Piazza Sigma 2' },
        { text: '€15 each, from the prices of menus.example in October 2026' },
        { text: 'Nobody says when it ends: I count 23:15.' },
      ],
      caution: null,
      reasons: [],
      sources: [{ label: 'menus.example, October 5, 2026', url: 'https://www.menus.example/prices' }],
      links: [
        { label: 'The page of the event', url: 'https://agenda.example/event' },
        { label: 'See it on the map', url: 'https://www.openstreetmap.org/?mlat=45&mlon=9#map=18/45/9' },
      ],
    });
  });

  it('Given an event with its end and no address, When it is explained, Then nothing is made up', () => {
    const [quartet] = EVERYTHING.events;
    const events = quartet === undefined ? [] : [{ ...quartet, address: null }];
    const facts = factsOfStop(event({ endEstimated: false }), cityData({ ...EVERYTHING, events }), t, 'en');

    expect(textsOf(facts)).toEqual(['€15 each, from the prices of menus.example in October 2026']);
  });

  it('Given an exhibition, When it is explained, Then it has hours, and the page that says them', () => {
    const photographs = visit({ id: 'photographs', open: [{ from: 600, to: 1140 }] });

    const about = factsOf(photographs);

    expect(textsOf(about)).toEqual([
      'Piazza Sigma 2',
      '€5 each, from the prices of menus.example in October 2026',
      'Open 10:00–19:00',
    ]);
    expect(about.sources.map(({ label }) => label)).toEqual([
      'menus.example, October 5, 2026',
      'agenda.example, December 27, 2026',
    ]);
  });

  it('Given an exhibition without hours, When it is explained, Then there is no page for them', () => {
    const exhibitions = EVERYTHING.exhibitions.map(exhibition => ({ ...exhibition, hours: null }));
    const place = visit({ id: 'photographs', open: null });

    expect(factsOfStop(place, cityData({ ...EVERYTHING, exhibitions }), t, 'en').sources).toHaveLength(1);
  });
});

describe('what there is to say of a bed', () => {
  it.each([
    [FLAT, 'en', '4.9 out of 5, 120 reviews on Airbnb'],
    [ATTIC, 'en', '5 out of 5, 1 review on Airbnb'],
    [{ ...FLAT, rating: 4.87 }, 'it', '4,87 su 5'],
  ])('Given %j, When its rating is written in "%s", Then it is as people there do: %s', (stay, language, expected) => {
    expect(ratingOf(stay, i18n.getFixedT(language), language)).toContain(expected);
  });

  it('Given a bed, When it is explained, Then it says that the price is the usual one, and where to see the real one', () => {
    expect(factsOfStay(FLAT, t)).toEqual({
      facts: [{ text: 'This is what a usual night costs: check yours on its page.' }],
      caution: null,
      reasons: [],
      sources: [],
      links: [
        { label: 'See it on Airbnb', url: 'https://beds.example/flat' },
        { label: 'See it on the map', url: 'https://www.openstreetmap.org/?mlat=45&mlon=9#map=18/45/9' },
      ],
    });
  });
});
