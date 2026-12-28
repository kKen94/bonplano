import { use } from 'react';
import { MemoryContext } from '@/constants/memory-context';
import { SEARCH_BEGINS } from '@/constants/search';
import { useFollowed } from '@/hooks/use-followed';
import type { Asked } from '@/models/asked.model';
import type { Search } from '@/models/search.model';

/** What has been found so far for a question. The search goes on while a page follows it. */
export function useSearch({ question, data }: Asked): Search {
  return useFollowed(use(MemoryContext).search(question, data), SEARCH_BEGINS);
}
