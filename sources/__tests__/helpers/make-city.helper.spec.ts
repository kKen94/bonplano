import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { makeCity } from '../../src/helpers/make-city.helper.ts';
import type { CityFacts } from '../../src/models/city-facts.model.ts';
import type { CityEvidence } from '../../src/models/evidence.model.ts';
import type { MadeCity } from '../../src/models/made-city.model.ts';
import type { Reader } from '../../src/models/reader.model.ts';
import type { ReceivedReport } from '../../src/models/received-report.model.ts';
import { eventHtml, eventRecord } from '../fixtures/agenda.fixture.ts';
import { BEDS_AREA, CENTER, evidence, facts, noted, recommended, spend, TODAY } from '../fixtures/city.fixture.ts';
import { bedRow, bedsPage, bedsTable, TABLE_DATE, tax } from '../fixtures/listing.fixture.ts';
import { closure, gem, gems, missing } from '../fixtures/report.fixture.ts';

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

  /** Makes the files of a city from what was written by hand, what the sources answer and what people report. */
  function make(
    what: CityEvidence,
    { readData = answer, readPage = page }: Partial<Reader> = {},
    reports: readonly ReceivedReport[] = [],
    changes: Partial<CityFacts> = {},
  ): Promise<MadeCity> {
    writeFileSync(join(folder, 'city.json'), JSON.stringify(facts(changes)));
    writeFileSync(join(folder, 'evidence.json'), JSON.stringify(what));

    return makeCity(pathToFileURL(`${folder}/`), { readData, readPage }, reports, NOW);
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
    expect(read('map.json')).toEqual({
      attribution: expect.objectContaining({ licence: 'ODbL-1.0', date: TODAY }) as object,
      places: [
        { id: 'n1', name: 'Place 1', address: null, near: null },
        { id: 'not-on-the-map', name: 'Place 3', address: 'Via Roma 1', near: null },
      ],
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

  it('Given a bed whose price has the tourist tax in it, When the files are made, Then nobody pays it twice', async () => {
    // Three nights at 1,234, of which 14 are for the city: the app adds them for each person.
    const bed = bedRow({ latitude: '45', longitude: '9', price_quote_raw: '{"quote":{"taxes":"42.00"}}' });
    const readData: Reader['readData'] = (url, options) => {
      return url.includes('insideairbnb') ? Promise.resolve(bedsTable(bed)) : answer(url, options);
    };
    const stayCharges = [tax({ fixed: 14 })];

    await make(EVIDENCE, { readData }, [], { stayCharges });

    expect(read('stays.json')).toMatchObject({ charges: stayCharges, stays: [{ price: 1220 }] });
  });

  it('Given a city without open beds or events, When its files are made, Then they say that nobody publishes them', async () => {
    const { text } = await make(evidence([noted(1, MEAL)]), {}, [], { agenda: null, bedsArea: null });

    expect(read('stays.json')).toEqual({ attribution: null, charges: null, stays: [] });
    expect(read('events.json')).toEqual({ attribution: null, events: [], exhibitions: [] });
    expect(text).toBe('## A city, 2026-12-27\n\n1 places, 0 stays, 0 events and 0 exhibitions.\n\n');
  });

  it('Given an agenda, When the files are made, Then it is asked for a whole year', async () => {
    const readData = vi.fn(answer);

    await make(EVIDENCE, { readData });

    const asked = readData.mock.calls.map(([url]) => decodeURIComponent(url)).find(url => url.includes('agenda'));

    expect(asked).toContain("start <= date'2027-12-27'");
  });

  it('Given what a program cannot settle, When the files are made, Then a person knows what to look at', async () => {
    await expect(make(EVIDENCE)).resolves.toEqual({
      isAllRight: true,
      text: [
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
    });
  });

  it('Given a map that nobody could ask for days, When the files are made, Then they say of which day it is', async () => {
    const readData: Reader['readData'] = async (url, options) => {
      const data = await answer(url, options);

      return url.includes('overpass') ? Buffer.from(data.toString('utf8').replace(TODAY, '2026-12-20')) : data;
    };
    const { isAllRight, text } = await make(EVIDENCE, { readData });

    expect(read('places.json')).toMatchObject({ attribution: { date: '2026-12-20' } });
    expect(read('map.json')).toMatchObject({ attribution: { date: '2026-12-20' } });
    expect(text).toContain('- the map is the one of 2026-12-20: its server has not answered since\n');
    expect(isAllRight).toBe(true);
  });

  it('Given a city where all is well, When the files are made, Then there is nothing to look at', async () => {
    const readPage = (url: string): Promise<string | null> => page(url.replace('/2', '/1'));

    await expect(make(evidence([noted(1, MEAL)]), { readPage })).resolves.toEqual({
      isAllRight: true,
      text: '## A city, 2026-12-27\n\n1 places, 1 stays, 2 events and 0 exhibitions.\n\n',
    });
  });

  it('Given what people report, When the files are made, Then it is in them, and nobody can tell when it was', async () => {
    const reports = [gem('n1'), gem('n1', ['bar'], '2026-12-01'), closure('n1', '2026-12-26'), missing(), missing()];
    const { isAllRight, text } = await make(EVIDENCE, {}, reports);

    expect(read('places.json')).toMatchObject({
      places: [
        { id: 'n1', foundClosed: { people: 1, last: '2026-12-26' }, uses: [{ reasons: { gemReports: 1 } }] },
        { id: 'not-on-the-map', foundClosed: null, uses: [{ reasons: { gemReports: 0 } }] },
      ],
    });
    expect(readFileSync(join(folder, 'places.json'), 'utf8')).not.toContain('2026-12-01');
    expect(isAllRight).toBe(true);
    expect(text).toContain(
      'People reported 2 gems that count, and 2 that are not on the map: somebody has to read those.\n',
    );
    expect(text).toContain('- Place 1: 1 of who went there found it closed, the last time on 2026-12-26\n');
  });

  it('Given what people report of another city, When the files are made, Then it changes nothing here', async () => {
    const [{ day, report }] = [gem('n1')];
    const { text } = await make(EVIDENCE, {}, [{ day, report: { ...report, city: 'another-city' } }]);

    expect(read('places.json')).toMatchObject({ places: [{ uses: [{ reasons: { gemReports: 0 } }] }, {}] });
    expect(text).not.toContain('People reported');
  });

  it('Given too many gems in a day, When the files are made, Then they are made without them, and somebody is told', async () => {
    const { isAllRight, text } = await make(EVIDENCE, {}, gems(21, 'n1'));

    expect(read('places.json')).toMatchObject({ places: [{ uses: [{ reasons: { gemReports: 0 } }] }, {}] });
    expect(isAllRight).toBe(false);
    expect(text).toContain(
      '- 21 gems arrived on 2026-12-27, and they wait: look at them, and then write that day in "reportsChecked"\n',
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

      const osm3s = { timestamp_osm_base: `${TODAY}T10:00:00Z` };

      return Promise.resolve(Buffer.from(JSON.stringify({ osm3s, elements: [element] })));
    }
  }
}
