import { use } from 'react';
import { NOT_ASKED, ON_ITS_WAY } from '@/constants/loading';
import { MemoryContext } from '@/constants/memory-context';
import { useFollowed } from '@/hooks/use-followed';
import type { CityData } from '@/models/city-data.model';
import type { Loading } from '@/models/loading.model';

/**
 * All that the app knows of a city. It starts to arrive the first time that a page asks for it.
 *
 * @param id the city, or undefined until it is known.
 */
export function useCity(id: string | undefined): Loading<CityData> {
  const memory = use(MemoryContext);

  return useFollowed(id === undefined ? NOT_ASKED : memory.city(id), ON_ITS_WAY);
}
