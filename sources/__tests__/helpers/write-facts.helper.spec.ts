import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { findFacts } from '../../src/helpers/find-facts.helper.ts';
import { writeFacts } from '../../src/helpers/write-facts.helper.ts';
import { evidence, facts, TODAY } from '../fixtures/city.fixture.ts';
import { guide } from '../fixtures/guide.fixture.ts';

vi.mock('../../src/helpers/find-facts.helper.ts', () => ({ findFacts: vi.fn() }));

const CITY = { id: 'n1', name: 'A city', country: 'IT' };
const NOW = new Date(`${TODAY}T12:00:00Z`);

describe('writeFacts', () => {
  const reader = { readData: vi.fn(), readPage: vi.fn() };
  let folder = '';

  beforeEach(async () => {
    folder = await mkdtemp(join(tmpdir(), 'facts-'));
    await writeFile(join(folder, 'world.json'), JSON.stringify({ cities: [CITY] }));
    await writeFile(join(folder, 'guides.json'), JSON.stringify({ guides: [guide()] }));
    vi.mocked(findFacts).mockResolvedValue({ facts: facts(), text: 'What was found.' });
  });

  afterEach(async () => {
    await rm(folder, { recursive: true });
  });

  it('Given the name of a city, When its facts are written, Then they are in a folder of its own', async () => {
    const found = await writeFacts(pathToFileURL(`${folder}/`), 'a city', reader, NOW);

    expect(found.text).toBe('What was found.');
    expect(findFacts).toHaveBeenCalledExactlyOnceWith(reader, CITY, { guides: [guide()], ready: [] }, NOW);
    await expect(readFile(join(folder, 'a-city/city.json'), 'utf8')).resolves.toBe(
      `${JSON.stringify(facts(), null, 2)}\n`,
    );
  });

  it('Given a city that has its facts, When they are looked for again, Then they stay as they are', async () => {
    await mkdir(join(folder, 'a-city'));
    await writeFile(join(folder, 'a-city/city.json'), 'by hand');

    await expect(writeFacts(pathToFileURL(`${folder}/`), 'n1', reader, NOW)).rejects.toThrow(
      'A city has its city.json already, and it stays as it is.',
    );
    await expect(readFile(join(folder, 'a-city/city.json'), 'utf8')).resolves.toBe('by hand');
  });

  it('Given cities that are ready, and one that is not yet, When facts are looked for, Then the ready ones help', async () => {
    const other = { facts: facts({ id: 'another-city' }), evidence: evidence([]) };

    await mkdir(join(folder, 'another-city'));
    await writeFile(join(folder, 'another-city/city.json'), JSON.stringify(other.facts));
    await writeFile(join(folder, 'another-city/evidence.json'), JSON.stringify(other.evidence));
    await mkdir(join(folder, 'not-ready'));
    await writeFile(join(folder, 'not-ready/city.json'), JSON.stringify(facts({ id: 'not-ready' })));
    await writeFacts(pathToFileURL(`${folder}/`), 'a city', reader, NOW);

    expect(findFacts).toHaveBeenCalledExactlyOnceWith(reader, CITY, { guides: [guide()], ready: [other] }, NOW);
  });

  it('Given facts that nobody can find, When they are looked for, Then no folder is left behind', async () => {
    vi.mocked(findFacts).mockRejectedValue(new Error('Too few restaurants.'));

    await expect(writeFacts(pathToFileURL(`${folder}/`), 'n1', reader, NOW)).rejects.toThrow('Too few restaurants.');
    await expect(readdir(folder)).resolves.toEqual(['guides.json', 'world.json']);
  });
});
