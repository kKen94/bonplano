import { use } from 'react';
import { ON_ITS_WAY } from '@/constants/loading';
import { MemoryContext } from '@/constants/memory-context';
import { useFollowed } from '@/hooks/use-followed';
import type { CityEntry } from '@/models/city-data.model';
import type { Loading } from '@/models/loading.model';

/** The cities that the app knows. */
export function useCities(): Loading<readonly CityEntry[]> {
  return useFollowed(use(MemoryContext).cities(), ON_ITS_WAY);
}
