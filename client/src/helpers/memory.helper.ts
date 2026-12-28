import { SEARCH_BEGINS } from '@/constants/search';
import { loadCities, loadCity, loadMap, loadWorld } from '@/helpers/city-data.helper';
import { followLoad, followSteps } from '@/helpers/followed.helper';
import { writeDraft } from '@/helpers/question-address.helper';
import { createReports } from '@/helpers/reports.helper';
import { searchFor } from '@/helpers/search.helper';
import type { CityData, CityMap } from '@/models/city-data.model';
import type { Followed } from '@/models/followed.model';
import type { Loading } from '@/models/loading.model';
import type { Memory } from '@/models/memory.model';
import type { Search } from '@/models/search.model';
import type { World } from '@/models/world.model';

/** What is under a key, made the first time that it is asked for. */
function keptIn<Key, Value>(
  kept: { get: (key: Key) => Value | undefined; set: (key: Key, value: Value) => unknown },
  key: Key,
  make: () => Value,
): Value {
  const value = kept.get(key) ?? make();
  kept.set(key, value);

  return value;
}

/** The memory of an app that has just been opened: empty, but for what this phone has reported. */
export function createMemory(): Memory {
  const cities = followLoad(loadCities);
  const byId = new Map<string, Followed<Loading<CityData>>>();
  const maps = new Map<string, Followed<Loading<CityMap>>>();
  const parts = new Map<number, Followed<Loading<World>>>();
  // When the files of a city are loaded again, what was found in the old ones goes with them.
  const searches = new WeakMap<CityData, Map<string, Followed<Search>>>();

  return {
    reports: createReports(),
    cities: () => cities,
    city: id => keptIn(byId, id, () => followLoad(() => loadCity(id))),
    map: id => keptIn(maps, id, () => followLoad(() => loadMap(id))),
    world: part => keptIn(parts, part, () => followLoad(() => loadWorld(part))),
    search: (question, data) =>
      keptIn(
        keptIn(searches, data, () => new Map<string, Followed<Search>>()),
        JSON.stringify(writeDraft(question)),
        () => followSteps(SEARCH_BEGINS, searchFor(question, data)),
      ),
  };
}
