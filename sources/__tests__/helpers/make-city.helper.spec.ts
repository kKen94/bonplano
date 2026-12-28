import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { makeCity } from '../../src/helpers/make-city.helper.ts';
import type { CityEvidence } from '../../src/models/evidence.model.ts';
import type { Reader } from '../../src/models/reader.model.ts';
import { eventHtml, eventRecord } from '../fixtures/agenda.fixture.ts';
import { BEDS_AREA, CENTER, evidence, facts, noted, recommended, spend, TODAY } from '../fixtures/city.fixture.ts';
import { bedRow, bedsPage, bedsTable, TABLE_DATE } from '../fixtures/listing.fixture.ts';

const NOW = new Date(`${TODAY}T12:00:00Z`);
const MEAL = { restaurant: recommended({ spend: spend(30) }) };
const EVIDENCE = evidence([
  noted(1, MEAL),
  noted(2, MEAL),
  noted(3, MEAL, { id: 'not-on-the-map', where: { address: 'Via Roma 1', position: CENTER } }),
]);

describe('makeCity', () => {
  let folder = '';

  beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), 'city-'));
  });

  afterEach(() => {
    rmSync(folder, { recursive: true });
  });

  /** Makes the files of a city from what was written by hand and what the sources answer. */
  function make(what: CityEvidence, { readData = answer, readPage = page }: Partial<Reader> = {}): Promise<string> {
    writeFileSync(join(folder, 'city.json'), JSON.stringify(facts()));
    writeFileSync(join(folder, 'evidence.json'), JSON.stringify(what));

    return makeCity(pathToFileURL(`${folder}/`), { readData, readPage }, NOW);
  }

  function read(name: string): unknown {
    return JSON.parse(readFileSync(join(folder, name), 'utf8'));
  }

  it('Given all that is known of a city, When its files are made, Then each says whose data it has', async () => {
    await make(EVIDENCE);

    expect(read('places.json')).toMatchObject({
      attribution: { by: 'OpenStreetMap contributors', licence: 'ODbL-1.0', date: TODAY },
      places: [{ id: 'n1', name: 'Place 1' }, { id: 'not-on-the-map' }],
    });
    expect(read('stays.json')).toMatchObject({
      // The day the table was made, and not the day it was read.
      attribution: { by: 'Inside Airbnb', licence: 'CC-BY-4.0', date: TABLE_DATE },
      stays: [{ id: 'airbnb-42' }],
    });
    expect(read('events.json')).toMatchObject({
      attribution: { by: 'A city', url: 'https://agenda.example', licence: 'CC-BY-4.0', date: TODAY },
      events: [{ id: 'agenda-1', price: { amount: 12 } }],
      exhibitions: [],
    });
  });

  it('Given an agenda, When the files are made, Then it is asked for a whole year', async () => {
    const readData = vi.fn(answer);

    await make(EVIDENCE, { readData });

    const asked = readData.mock.calls.map(([url]) => decodeURIComponent(url)).find(url => url.includes('agenda'));

    expect(asked).toContain("start <= date'2027-12-27'");
  });

  it('Given what a program cannot settle, When the files are made, Then a person knows what to look at', async () => {
    await expect(make(EVIDENCE)).resolves.toBe(
      [
        '## A city, 2026-12-27',
        '',
        '2 places, 1 stays, 1 events and 0 exhibitions.',
        '',
        'To look at:',
        '',
        '- Place 2: it is not on the map any more',
        '- Event 2: its page cannot be read, https://agenda.example/events/2',
        '',
        '',
      ].join('\n'),
    );
  });

  it('Given a city where all is well, When the files are made, Then there is nothing to look at', async () => {
    const readPage = (url: string): Promise<string | null> => page(url.replace('/2', '/1'));

    await expect(make(evidence([noted(1, MEAL)]), { readPage })).resolves.toBe(
      '## A city, 2026-12-27\n\n1 places, 1 stays, 2 events and 0 exhibitions.\n\n',
    );
  });

  it('Given a slip in what was written by hand, When the files are made, Then none is, and nobody is asked', async () => {
    const readData = vi.fn(answer);

    await expect(make(evidence([noted(1, MEAL), noted(1, MEAL)]), { readData })).rejects.toThrow(
      'what was written by hand has to be corrected first:\nn1: it is there twice',
    );
    expect(readData).not.toHaveBeenCalled();
    expect(readdirSync(folder).sort()).toEqual(['city.json', 'evidence.json']);
  });
});

/** The page of the tables of the beds, and the ones of two events: only the first is there. */
function page(url: string): Promise<string | null> {
  if (url.startsWith('https://insideairbnb.com/')) {
    return Promise.resolve(bedsPage([BEDS_AREA, TABLE_DATE]));
  }

  return Promise.resolve(url.endsWith('/1') ? eventHtml('Ingresso 12 €') : null);
}

/** The map, the beds or the agenda, by the address that is asked. */
function answer(...[url]: Parameters<Reader['readData']>): Promise<Buffer> {
  const { host } = new URL(url);

  switch (host) {
    case 'data.insideairbnb.com':
      return Promise.resolve(bedsTable(bedRow({ latitude: '45', longitude: '9' })));
    case 'agenda.example':
      return Promise.resolve(Buffer.from(JSON.stringify([eventRecord('1'), eventRecord('2')])));
    default: {
      const element = {
        type: 'node',
        id: 1,
        lat: 45,
        lon: 9,
        tags: { name: 'Place 1' },
        timestamp: '2026-05-01T10:00:00Z',
      };

      return Promise.resolve(Buffer.from(JSON.stringify({ elements: [element] })));
    }
  }
}
