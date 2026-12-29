import { env } from 'node:process';
import { fileURLToPath } from 'node:url';
import { GUIDE_LIMITS } from '../src/constants/guides.ts';
import { AI_ROBOTS, DAYS_KEPT } from '../src/constants/reading.ts';
import { createAi, findAiAccount } from '../src/helpers/ai.helper.ts';
import { forgetOlderThan } from '../src/helpers/forget.helper.ts';
import { createReader } from '../src/helpers/reader.helper.ts';
import { writeEvidence } from '../src/helpers/write-evidence.helper.ts';

// `npm run evidence -w sources florence` reads what the guides say of a city, and writes data/florence/evidence.json: it
// needs the city.json of that folder. When the AI has answered enough for one day it writes nothing and fails, and the
// same command goes on from there the day after.
const [name] = process.argv.slice(2);
const cache = fileURLToPath(new URL('../.cache/', import.meta.url));
const answers = fileURLToPath(new URL('../.answers/', import.meta.url));

if (name === undefined) {
  throw new Error('Which city? Write the name of its folder in data/.');
}

// A page of a guide is kept only for as long as it is needed.
await forgetOlderThan(cache, DAYS_KEPT.longest);

const { evidence, text } = await writeEvidence(new URL('../../data/', import.meta.url), name, {
  ai: await createAi(answers, findAiAccount(env)),
  reader: createReader(cache),
  readerOf: () => createReader(cache, AI_ROBOTS, GUIDE_LIMITS.minutes),
});

process.stdout.write(text);
process.exitCode = evidence === null ? 1 : 0;
