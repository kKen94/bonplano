import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { writeEvidence } from '../../src/helpers/write-evidence.helper.ts';
import type { EvidenceTools } from '../../src/models/evidence-tools.model.ts';
import { facts } from '../fixtures/city.fixture.ts';
import { guide, mapOfPages, siteWith } from '../fixtures/guide.fixture.ts';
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
  ],
};

describe('writeEvidence', () => {
  let folder = '';
  let data = new URL('file:///');

  beforeEach(async () => {
    folder = await mkdtemp(join(tmpdir(), 'evidence-'));
    data = pathToFileURL(`${folder}/`);
    await mkdir(join(folder, 'a-city'));
    await writeFile(join(folder, 'a-city/city.json'), JSON.stringify(facts()));
    await writeFile(join(folder, 'guides.json'), JSON.stringify({ guides: [guide()] }));
  });

  afterEach(async () => {
    await rm(folder, { recursive: true });
  });

  function tools(answer: ReturnType<typeof judgement> | null = judgement()): EvidenceTools {
    const readPage = siteWith({
      '/sitemap.xml': mapOfPages({ '/a-city': '2026-01-01' }),
      '/a-city': '<p>Da Vito si mangia bene.</p>',
    });
    const readData = vi.fn(() => Promise.resolve(Buffer.from(JSON.stringify(MAP))));
    const reader = { readData, readPage };

    return { ai: aiWith({ judge: () => Promise.resolve(answer) }), reader, readerOf: () => reader };
  }

  it('Given a city without its evidence, When it is looked for, Then it is written as somebody would', async () => {
    const { evidence } = await writeEvidence(data, 'a-city', tools());
    const written = await readFile(join(folder, 'a-city/evidence.json'), 'utf8');

    expect(written).toBe(`${JSON.stringify(evidence, null, 2)}\n`);
    expect(evidence?.places).toHaveLength(1);
  });

  it('Given an AI that has answered enough, When it is looked for, Then nothing is written', async () => {
    await writeEvidence(data, 'a-city', tools(null));

    await expect(readFile(join(folder, 'a-city/evidence.json'))).rejects.toThrow('ENOENT');
  });

  it('Given an evidence that somebody wrote, When it is looked for, Then it stays as it is', async () => {
    await writeFile(join(folder, 'a-city/evidence.json'), 'by hand');

    await expect(writeEvidence(data, 'a-city', tools())).rejects.toThrow('a-city has its evidence.json already');
    await expect(readFile(join(folder, 'a-city/evidence.json'), 'utf8')).resolves.toBe('by hand');
  });
});
