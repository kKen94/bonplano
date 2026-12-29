import { env } from 'node:process';
import { fileURLToPath } from 'node:url';
import { DAYS_KEPT } from '../src/constants/reading.ts';
import { dayIn } from '../src/helpers/date.helper.ts';
import { forgetOlderThan } from '../src/helpers/forget.helper.ts';
import { makeCities } from '../src/helpers/make-cities.helper.ts';
import { createReader } from '../src/helpers/reader.helper.ts';
import { askReports, findDatabase } from '../src/helpers/reports.helper.ts';
import { tellWanted } from '../src/helpers/wanted.helper.ts';

// `npm run make -w sources` makes the files of every city in data/, and `npm run make -w sources bologna` of that one.
// What it reads stays in .cache/ for some days, but not the reports. It fails when a city was not made, or when somebody
// has to look at something: the page says what.
const data = new URL('../../data/', import.meta.url);
const cache = fileURLToPath(new URL('../.cache/', import.meta.url));
const now = new Date();
const tell = (text: string): void => {
  process.stdout.write(text);
};

await forgetOlderThan(cache, DAYS_KEPT.longest);

const database = findDatabase(env);
const reports = database === null ? [] : await askReports(database, dayIn('UTC', now));
const isAllRight = await makeCities({ data, names: process.argv.slice(2) }, createReader(cache), reports, now, tell);

tell(
  database === null ? 'Nobody said where the reports are: the files are without them.\n' : tellWanted(reports, data),
);
process.exitCode = isAllRight ? 0 : 1;
