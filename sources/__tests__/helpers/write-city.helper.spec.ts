import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { writeCity } from '../../src/helpers/write-city.helper.ts';
import type { CityFile } from '../../src/models/city-file.model.ts';
import { TODAY } from '../fixtures/city.fixture.ts';

/** A file with so many things. */
function file(name: string, count: number): CityFile {
  const things = Array.from({ length: count }, (_, index) => ({ id: index.toString() }));

  return {
    name,
    attribution: { by: 'Somebody', url: 'https://data.example', licence: 'CC-BY-4.0', date: TODAY },
    lists: { things },
  };
}

describe('writeCity', () => {
  let folder = '';

  beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), 'write-'));
  });

  afterEach(() => {
    rmSync(folder, { recursive: true });
  });

  function write(...files: readonly CityFile[]): void {
    writeCity(pathToFileURL(`${folder}/`), files);
  }

  function countIn(name: string): number {
    const { things } = JSON.parse(readFileSync(join(folder, name), 'utf8')) as { things: unknown[] };

    return things.length;
  }

  it('Given a new city, When its files are written, Then they are all there', () => {
    write(file('places.json', 3), file('events.json', 0));

    expect(readdirSync(folder).sort()).toEqual(['events.json', 'places.json']);
    expect(countIn('places.json')).toBe(3);
  });

  it('Given a city that changes a little, When its files are written again, Then they are the new ones', () => {
    write(file('places.json', 10), file('events.json', 20));
    write(file('places.json', 9), file('events.json', 24));

    expect([countIn('places.json'), countIn('events.json')]).toEqual([9, 24]);
  });

  it('Given a source that broke, When the files are written again, Then none changes, not even the good ones', () => {
    write(file('places.json', 10), file('events.json', 20));

    expect(() => {
      write(file('places.json', 12), file('events.json', 1));
    }).toThrow(
      'too much is missing, so its files stay as they are:\nthings: 1 instead of 20\n' +
        'When it is right, delete them and make them again.',
    );
    expect([countIn('places.json'), countIn('events.json')]).toEqual([10, 20]);
  });
});
