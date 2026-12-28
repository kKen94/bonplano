import type { Search } from '@/models/search.model';

/** A search that has found nothing yet. */
export const SEARCH_BEGINS: Search = {
  done: false,
  plans: [],
  least: null,
  nights: 0,
  room: false,
  bigger: null,
  earlier: null,
};
