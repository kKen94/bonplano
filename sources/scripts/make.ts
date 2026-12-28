import { fileURLToPath } from 'node:url';
import { DAYS_KEPT } from '../src/constants.ts';
import { forgetOlderThan } from '../src/helpers/forget.helper.ts';
import { makeCities } from '../src/helpers/make-cities.helper.ts';
import { createReader } from '../src/helpers/reader.helper.ts';

// `npm run make -w sources` makes the files of every city in data/, and `npm run make -w sources bologna` of that one.
// What it reads stays in .cache/ for some days.
const data = new URL('../../data/', import.meta.url);
const cache = fileURLToPath(new URL('../.cache/', import.meta.url));

await forgetOlderThan(cache, DAYS_KEPT.longest);

const areAllMade = await makeCities({ data, names: process.argv.slice(2) }, createReader(cache), new Date(), text => {
  process.stdout.write(text);
});

process.exitCode = areAllMade ? 0 : 1;
