import { describe, expect, it, vi } from 'vitest';
import { findEvidence } from '../../src/helpers/find-evidence.helper.ts';
import type { Ai } from '../../src/models/ai.model.ts';
import type { EvidenceTools } from '../../src/models/evidence-tools.model.ts';
import { TODAY, facts } from '../fixtures/city.fixture.ts';
import { HOME, guide, mapOfPages, siteWith } from '../fixtures/guide.fixture.ts';
import { aiWith, judgement } from '../fixtures/judgement.fixture.ts';

const MAP = {
  osm3s: { timestamp_osm_base: '2026-12-27T10:00:00Z' },
  elements: [
    {
      type: 'node',
      id: 1,
      lat: 45,
      lon: 9,
      timestamp: '2026-05-01T10:00:00Z',
      tags: { name: 'Da Vito', amenity: 'restaurant' },
    },
    {
      type: 'node',
      id: 2,
      lat: 45,
      lon: 9,
      timestamp: '2026-05-01T10:00:00Z',
      tags: { name: 'Da Catena', amenity: 'restaurant', brand: 'Da Catena' },
    },
  ],
};

describe('findEvidence', () => {
  /** A guide with one page about the city, and an AI that says the same of all. */
  function tools(ai: Partial<Ai> = {}): EvidenceTools {
    const site = siteWith({
      '/robots.txt': `Sitemap: ${HOME}/broken.xml\nSitemap: ${HOME}/posts.xml`,
      '/broken.xml': new Error('it answers 500'),
      '/posts.xml': mapOfPages({ '/a-city-where-to-eat': '2026-01-01', '/in-una-citta': '2026-01-01' }),
      '/a-city-where-to-eat': '<p>Da Vito si mangia bene, con 25 euro, e anche Da Catena.</p>',
      '/in-una-citta': '<p>Si beve Da Vito.</p>',
    });
    const readData = vi.fn(() => Promise.resolve(Buffer.from(JSON.stringify(MAP))));

    return { ai: aiWith(ai), reader: { readData, readPage: vi.fn() }, readerOf: () => ({ readData, readPage: site }) };
  }

  it('Given a city that nobody knows, When its guides are read, Then there is what they say of its places', async () => {
    const { evidence, text } = await findEvidence(facts(), [guide()], tools(), TODAY);

    expect(evidence).toEqual({
      pages: { [`${HOME}/a-city-where-to-eat`]: {} },
      // Not the one of a chain.
      places: [
        {
          id: 'n1',
          name: 'Da Vito',
          evidence: { restaurant: { voices: [{ url: `${HOME}/a-city-where-to-eat`, opinion: 'for' }] } },
        },
      ],
      leftOut: [],
    });
    expect(text).toBe(
      [
        '## A city',
        '',
        '1 places on the map, and 1 times that a page names one.',
        '- a-guide.example: 1 pages',
        '  - Error: it answers 500',
        '',
        '1 places have an opinion, and 0 of them a price.',
        '',
      ].join('\n'),
    );
  });

  it('Given a page that says what one spends, When its city is read, Then the price is there too', async () => {
    const choose = (): Promise<Readonly<Record<string, number>>> => Promise.resolve({ amount_25: 0.9 });

    const { evidence, text } = await findEvidence(facts(), [guide()], tools({ choose }), TODAY);

    expect(evidence?.places[0]?.evidence.restaurant?.spend).toEqual({
      amount: 25,
      url: `${HOME}/a-city-where-to-eat`,
      date: TODAY,
    });
    expect(text).toContain('1 places have an opinion, and 1 of them a price.');
  });

  it('Given an AI that stops at the prices, When a city is read, Then there is nothing yet', async () => {
    const { evidence } = await findEvidence(facts(), [guide()], tools({ choose: () => Promise.resolve(null) }), TODAY);

    expect(evidence).toBeNull();
  });

  it('Given a city with another name in another language, When its guides are read, Then that counts too', async () => {
    const { text } = await findEvidence(facts({ alsoCalled: ['Una città'] }), [guide()], tools(), TODAY);

    expect(text).toContain('a-guide.example: 2 pages');
  });

  it('Given guides of many countries, When a city is read, Then only the ones of its country are, whatever their city', async () => {
    const guides = [
      guide({ site: 'of-the-country.example' }),
      guide({ site: 'of-the-city.example', city: 'n1' }),
      guide({ site: 'of-another-city.example', city: 'n2' }),
      guide({ site: 'of-another-country.example', country: 'FR' }),
    ];

    const { text } = await findEvidence(facts(), guides, tools(), TODAY);

    expect(text.match(/\S+\.example/g)).toEqual([
      'of-the-country.example',
      'of-the-city.example',
      'of-another-city.example',
    ]);
  });

  it('Given a guide for visitors, When a city is read, Then the AI is asked nothing about it', async () => {
    const judge = vi.fn<Ai['judge']>(() => Promise.resolve(judgement()));

    const { evidence } = await findEvidence(facts(), [guide({ forVisitors: ['food'] })], tools({ judge }), TODAY);

    expect(judge).not.toHaveBeenCalled();
    expect(evidence?.places).toEqual([]);
  });

  it('Given an AI that has answered enough, When a city is read, Then there is nothing yet, and how much is left', async () => {
    const { evidence, text } = await findEvidence(
      facts(),
      [guide()],
      tools({ judge: () => Promise.resolve(null) }),
      TODAY,
    );

    expect(evidence).toBeNull();
    expect(text).toContain('The AI has answered enough for today: 1 questions are left for tomorrow');
  });
});
