import { useState } from 'react';
import { toggled } from '@/helpers/toggled.helper';
import type { Opened } from '@/models/opened.model';

/** Keeps which places of a plan are open. It is not in the address: it changes how much one reads, not the plan. */
export function useOpened(): Opened {
  const [ids, setIds] = useState<readonly string[]>([]);
  const [arrived, setArrived] = useState<string | null>(null);

  return {
    isOpen: id => ids.includes(id),
    arrived,
    toggle: id => {
      setIds(toggled(ids, id));
    },
    replace: (from, to) => {
      setIds(ids.map(id => (id === from ? to : id)));
      setArrived(to);
    },
  };
}
