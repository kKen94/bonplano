import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { makeCities } from '../../src/helpers/make-cities.helper.ts';
import { makeCity } from '../../src/helpers/make-city.helper.ts';
import type { Reader } from '../../src/models/reader.model.ts';

vi.mock('../../src/helpers/make-city.helper.ts');

const NOW = new Date('2026-12-27T12:00:00Z');
const READER: Reader = { readData: vi.fn(), readPage: vi.fn() };

describe('makeCities', () => {
  let folder = '';
  const tell = vi.fn<(text: string) => void>();

  beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), 'cities-'));
    mkdirSync(join(folder, 'bologna'));
    mkdirSync(join(folder, 'lisbon'));
    writeFileSync(join(folder, 'README.md'), 'One folder for each city.');
    vi.mocked(makeCity).mockImplementation(({ pathname }) =>
      Promise.resolve(`made ${pathname.split('/').at(-2) ?? ''}`),
    );
  });

  afterEach(() => {
    rmSync(folder, { recursive: true });
  });

  function make(...names: readonly string[]): Promise<boolean> {
    return makeCities({ data: pathToFileURL(`${folder}/`), names }, READER, NOW, tell);
  }

  function told(): string[] {
    return tell.mock.calls.map(([text]) => text);
  }

  it('Given no name, When the cities are made, Then all of them are, and what is not a city is left alone', async () => {
    await expect(make()).resolves.toBe(true);
    expect(told().sort()).toEqual(['made bologna', 'made lisbon']);
    expect(makeCity).toHaveBeenCalledWith(pathToFileURL(`${folder}/bologna/`), READER, NOW);
  });

  it('Given a name, When the cities are made, Then only that one is', async () => {
    await expect(make('lisbon')).resolves.toBe(true);
    expect(told()).toEqual(['made lisbon']);
  });

  it('Given a city whose source is broken, When all are made, Then the others are, and it says what happened', async () => {
    vi.mocked(makeCity).mockRejectedValueOnce(new Error('the map cannot be read.'));

    await expect(make('bologna', 'lisbon')).resolves.toBe(false);
    expect(told()).toEqual(['## bologna was not made\n\nError: the map cannot be read.\n\n', 'made lisbon']);
  });
});
