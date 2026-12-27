import { MAX_MINUTES_ON_FOOT, NO_LEG, RIDE, WALKING_BETWEEN_STOPS, WALKING_FROM_STAY } from '../constants.ts';
import type { Leg } from '../models/leg.model.ts';
import type { Position } from '../models/position.model.ts';
import { kilometresOnFoot, minutesOnFoot } from './distance.helper.ts';

/** The way from one stop to the next. */
export function legBetween(from: Position, to: Position): Leg {
  return legOf(from, to, WALKING_BETWEEN_STOPS);
}

/** The way between a stay and a stop, whichever comes first: nothing, for who does not sleep there. */
export function legFromStay(stay: Position | null, stop: Position): Leg {
  return stay === null ? NO_LEG : legOf(stay, stop, WALKING_FROM_STAY);
}

function legOf(from: Position, to: Position, walking: { readonly free: number; readonly weight: number }): Leg {
  const kilometres = kilometresOnFoot(from, to);
  const onFoot = minutesOnFoot(kilometres);
  const ride = onFoot > MAX_MINUTES_ON_FOOT;

  return {
    minutesOnFoot: onFoot,
    ride,
    minutes: ride ? RIDE.waiting + Math.round((kilometres / RIDE.speed) * 60) : onFoot,
    loss: walking.weight * Math.max(0, kilometres - walking.free),
  };
}
