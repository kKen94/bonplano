import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import type { CityFacts } from '../models/city-facts.model.ts';
import type { EvidenceTools } from '../models/evidence-tools.model.ts';
import type { FoundEvidence } from '../models/found-evidence.model.ts';
import type { Guide } from '../models/guide.model.ts';
import { dayIn } from './date.helper.ts';
import { findEvidence } from './find-evidence.helper.ts';

/**
 * Writes the `evidence.json` of a city from what its guides say, once all of them have been asked about.
 *
 * @param data where the folders of the cities are, and the list of the guides.
 * @param name the folder of the city: it has its `city.json`.
 * @throws when somebody wrote one already: what a person noted is worth more.
 */
export async function writeEvidence(data: URL, name: string, tools: EvidenceTools): Promise<FoundEvidence> {
  const folder = new URL(`${name}/`, data);
  const file = new URL('evidence.json', folder);

  if (existsSync(file)) {
    throw new Error(`${name} has its evidence.json already, and it stays as it is.`);
  }

  const city = JSON.parse(readFileSync(new URL('city.json', folder), 'utf8')) as CityFacts;
  const { guides } = JSON.parse(readFileSync(new URL('guides.json', data), 'utf8')) as {
    readonly guides: readonly Guide[];
  };
  const found = await findEvidence(city, guides, tools, dayIn(city.timeZone, new Date()));

  if (found.evidence !== null) {
    writeFileSync(file, `${JSON.stringify(found.evidence, null, 2)}\n`);
  }

  return found;
}
