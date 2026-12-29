import { fileURLToPath } from 'node:url';
import { createReader } from '../src/helpers/reader.helper.ts';
import { writeFacts } from '../src/helpers/write-facts.helper.ts';

// `npm run facts -w sources florence` finds in the open data where a city is, when people eat there, its holidays and
// its beds, and writes data/florence/city.json. It is the first of three: then come `evidence` and `make`.
const [asked] = process.argv.slice(2);

if (asked === undefined) {
  throw new Error('Which city? Write its name, or its id in data/world.json.');
}

const data = new URL('../../data/', import.meta.url);
const cache = fileURLToPath(new URL('../.cache/', import.meta.url));
const { text } = await writeFacts(data, asked, createReader(cache), new Date());

process.stdout.write(text);
