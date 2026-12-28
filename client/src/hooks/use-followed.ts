import { useSyncExternalStore } from 'react';
import type { Followed } from '@/models/followed.model';

/**
 * Draws again every time that something changes by itself.
 *
 * @param followed what to follow.
 * @param first what there is while a page of the site is written, before anybody opens it.
 */
export function useFollowed<Value>({ follow, read }: Followed<Value>, first: Value): Value {
  return useSyncExternalStore(follow, read, () => first);
}
