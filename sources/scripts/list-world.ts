import { fileURLToPath } from 'node:url';
import { MAP_ATTRIBUTION, WORLD_FILE } from '../src/constants/map.ts';
import { dayIn } from '../src/helpers/date.helper.ts';
import { createReader } from '../src/helpers/reader.helper.ts';
import { askWorld, listWorld } from '../src/helpers/world.helper.ts';
import { writeCity } from '../src/helpers/write-city.helper.ts';

// `npm run world -w sources` lists the cities and the towns of the world, in data/world.json. Once a year is enough. It
// takes hours, because the countries are about 250, asked one at a time, and the server of the map is often busy: when it
// stops, the next time it goes on from where it was.
const data = new URL('../../data/', import.meta.url);
const cache = fileURLToPath(new URL('../.cache/', import.meta.url));
const world = await askWorld(createReader(cache), text => {
  process.stdout.write(text);
});

writeCity(data, [
  {
    name: WORLD_FILE,
    attribution: { ...MAP_ATTRIBUTION, date: dayIn('UTC', new Date()) },
    lists: { cities: listWorld(world) },
  },
]);
