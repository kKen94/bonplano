import { use } from 'react';
import { NOT_ASKED, ON_ITS_WAY } from '@/constants/loading';
import { MemoryContext } from '@/constants/memory-context';
import { partOf } from '@/helpers/world-part.helper';
import { useFollowed } from '@/hooks/use-followed';
import type { Loading } from '@/models/loading.model';
import type { World } from '@/models/world.model';

/** The cities of the world that can have the name that somebody is typing. Until they type, nothing is asked for. */
export function useWorld(typed: string): Loading<World> {
  const memory = use(MemoryContext);

  return useFollowed(typed.trim() === '' ? NOT_ASKED : memory.world(partOf(typed)), ON_ITS_WAY);
}
