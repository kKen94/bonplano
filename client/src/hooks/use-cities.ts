import { use } from 'react';
import { ON_ITS_WAY } from '@/constants/loading';
import { MemoryContext } from '@/constants/memory-context';
import { useFollowed } from '@/hooks/use-followed';
import type { CityList } from '@/models/city-data.model';
import type { Loading } from '@/models/loading.model';

/** The cities that are ready, and who lists the others. */
export function useCities(): Loading<CityList> {
  return useFollowed(use(MemoryContext).cities(), ON_ITS_WAY);
}
