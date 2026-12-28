import type { Stay } from '../models/place.model.ts';
import type { PlanRequest } from '../models/plan-request.model.ts';
import { isLiked } from './taste.helper.ts';

/** Tells whether somebody could sleep there: there is a bed for everybody, and it is the kind of place they want. */
export function isBedFor({ id, kind, sleeps }: Stay, { people, stayKinds, without }: PlanRequest): boolean {
  return sleeps >= people && isLiked([kind], stayKinds) && !without.includes(id);
}
