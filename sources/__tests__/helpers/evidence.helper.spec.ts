import { describe, expect, it } from 'vitest';
import { peersFor } from '../../src/helpers/evidence.helper.ts';
import { evidence, facts, noted, pageOf, recommended, restaurantsAt, TODAY } from '../fixtures/city.fixture.ts';

describe('peersFor', () => {
  it('Given a bar and a restaurant, When the restaurants are compared, Then the bar is not among them', () => {
    const places = [noted(1, { bar: recommended() }), noted(2, { restaurant: recommended() })];

    expect(peersFor('restaurant', evidence(places), facts(), TODAY).map(({ ranked }) => ranked?.id)).toEqual(['n2']);
  });

  it('Given a place that nobody recommends, When it is compared, Then it is there for its prices alone', () => {
    const [place] = restaurantsAt(30);
    const peers = peersFor('restaurant', evidence(place === undefined ? [] : [place]), facts(), TODAY);

    expect(peers).toEqual([{ noted: place?.evidence.restaurant, ranked: null }]);
  });

  it('Given a page, When a place is compared, Then its voice has the site, the author and the day of the page', () => {
    const url = 'https://www.a-guide.example/ten-trattorias';
    const place = noted(1, { restaurant: { voices: [{ url, opinion: 'for', praises: ['passatelli'] }] } });
    const pages = { [url]: { author: 'Somebody', date: '2025-03-01' } };
    const [peer] = peersFor('restaurant', evidence([place], { pages }), facts(), TODAY);

    expect(peer?.ranked?.recommendedBy).toEqual([
      {
        publisher: 'a-guide.example',
        author: 'Somebody',
        url,
        date: '2025-03-01',
        opinion: 'for',
        praises: ['passatelli'],
      },
    ]);
  });

  it('Given a page that nobody signs or dates, When a place is compared, Then the voice says so', () => {
    const place = noted(1, { restaurant: { voices: [{ url: pageOf('a-guide'), opinion: 'for' }] } });
    const [peer] = peersFor('restaurant', evidence([place], { pages: {} }), facts(), TODAY);

    expect(peer?.ranked?.recommendedBy).toMatchObject([{ author: null, date: null, praises: [] }]);
  });

  it('Given two sites that report the same guide, When a place is compared, Then the guide speaks once', () => {
    const voices = ['one-paper', 'another-paper'].map(site => {
      return { url: pageOf(site), by: 'a-famous-guide.example', opinion: 'for' as const };
    });
    const [peer] = peersFor('restaurant', evidence([noted(1, { restaurant: { voices } })]), facts(), TODAY);

    expect(peer?.ranked?.recommendedBy.map(({ publisher }) => publisher)).toEqual(['a-famous-guide.example']);
  });

  it.each([
    ['restaurant', 'for-tourists', ['for-tourists.example']],
    ['restaurant', 'sights', []],
    ['visit', 'sights', ['sights.example']],
    ['visit', 'for-tourists', []],
  ] as const)('Given a %s named by %s, When it is compared, Then the visitors know it from %j', (kind, site, known) => {
    const voices = [...recommended().voices, { url: pageOf(site), opinion: 'neutral' as const }];
    const [peer] = peersFor(kind, evidence([noted(1, { [kind]: { voices } })]), facts(), TODAY);

    expect(peer?.ranked?.knownToVisitorsFrom).toEqual(known);
  });
});
