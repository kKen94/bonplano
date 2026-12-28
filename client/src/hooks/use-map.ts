import { use } from 'react';
import { ON_ITS_WAY } from '@/constants/loading';
import { MemoryContext } from '@/constants/memory-context';
import { useFollowed } from '@/hooks/use-followed';
import type { CityMap } from '@/models/city-data.model';
import type { Loading } from '@/models/loading.model';

/** The places of a city that somebody can report: all the ones that the map has, and not only what the app proposes. */
export function useMap(id: string): Loading<CityMap> {
  return useFollowed(use(MemoryContext).map(id), ON_ITS_WAY);
}
