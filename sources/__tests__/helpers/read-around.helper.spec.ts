import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { toBaseFile } from '../../src/helpers/base-file.helper.ts';
import { filesAround, readAround } from '../../src/helpers/read-around.helper.ts';
import { listedPlace } from '../fixtures/world-place.fixture.ts';

const GREENWICH = { latitude: 51.5, longitude: 0.01 };

describe('filesAround', () => {
  it('Given a point near the edge of a part, When its files are looked for, Then there is the next one, if it has places', () => {
    const files = { '0': 3, '10': 4, '12': 5, '2': 6 };

    // Greenwich is about seven hundred metres from the meridian, and the part 12 begins at 45 degrees.
    expect(filesAround({ files }, GREENWICH, 0.5)).toEqual(['10']);
    expect(filesAround({ files }, GREENWICH, 1)).toEqual(['0', '10']);
    expect(filesAround({ files: { '10': 4 } }, GREENWICH, 1)).toEqual(['10']);
  });
});

describe('readAround', () => {
  let base = '';

  beforeEach(async () => {
    base = await mkdtemp(join(tmpdir(), 'base-'));
  });

  afterEach(async () => {
    await rm(base, { recursive: true });
  });

  it('Given a base, When what is around a point is read, Then only the near places of the near files are there', async () => {
    const near = listedPlace('Near', { ...GREENWICH });
    const beyond = listedPlace('Beyond the meridian', { latitude: 51.5, longitude: -0.001 });
    const far = listedPlace('Oslo', { latitude: 59.9, longitude: 10.7 });

    await writeFile(join(base, '0.json'), toBaseFile([beyond]));
    await writeFile(join(base, '1.json'), toBaseFile([near, far]));
    // The file of the third part is not there: whoever reads it here makes a mistake.
    await writeFile(join(base, 'index.json'), JSON.stringify({ files: { '0': 1, '1': 2, '2': 1 } }));

    await expect(readAround(base, GREENWICH, 3)).resolves.toEqual([beyond, near]);
  });
});
