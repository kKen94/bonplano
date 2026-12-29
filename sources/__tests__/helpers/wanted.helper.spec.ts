import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { tellWanted } from '../../src/helpers/wanted.helper.ts';
import type { ReceivedReport } from '../../src/models/received-report.model.ts';
import { facts } from '../fixtures/city.fixture.ts';
import { gem, wanted } from '../fixtures/report.fixture.ts';

describe('tellWanted', () => {
  let folder = '';

  beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), 'wanted-'));
    addCity('a-city', 'n1');
    writeFileSync(join(folder, 'a-city', 'evidence.json'), '{}');
  });

  afterEach(() => {
    rmSync(folder, { recursive: true });
  });

  function addCity(name: string, onMap: string): void {
    mkdirSync(join(folder, name));
    writeFileSync(join(folder, name, 'city.json'), JSON.stringify(facts({ onMap })));
  }

  function listTheWorld(): void {
    const cities = [
      { id: 'n1', name: 'A city', country: 'IT' },
      { id: 'n2', name: 'Lisboa', country: 'PT' },
      { id: 'n3', name: 'Porto', country: 'PT' },
      { id: 'n4', name: 'Tomar', country: 'PT' },
    ];

    writeFileSync(join(folder, 'world.json'), JSON.stringify({ cities }));
  }

  function tell(...reports: readonly ReceivedReport[]): string {
    return tellWanted(reports, pathToFileURL(`${folder}/`));
  }

  it('Given the cities that people would like, When they are told, Then the one that most want is the first', () => {
    listTheWorld();

    expect(tell(wanted('n2'), gem('n7'), wanted('n3'), wanted('n1'), wanted('n3'), wanted('n404'))).toBe(
      [
        '## Cities that people would like',
        '',
        '- Porto, PT: 2 (https://www.openstreetmap.org/node/3)',
        '- Lisboa, PT: 1 (https://www.openstreetmap.org/node/2)',
        '',
        '',
      ].join('\n'),
    );
  });

  it('Given that nobody asks for one that is not ready, When they are told, Then there is nothing to say', () => {
    listTheWorld();

    expect(tell(gem('n7'), wanted('n1'))).toBe('');
  });

  it('Given a city that is being prepared, When they are told, Then people are still waiting for it', () => {
    listTheWorld();
    addCity('tomar', 'n4');

    expect(tell(wanted('n4'))).toContain('- Tomar, PT: 1');
  });

  it('Given no list of the world, When they are told, Then nobody knows what they are called', () => {
    expect(tell(wanted('n2'))).toBe('');
  });
});
