import type { Position } from '../../src/models/position.model.ts';
import type { PlannedDay, TripPlan, TripStop } from '../../src/models/trip-plan.model.ts';
import type { TripRequest } from '../../src/models/trip-request.model.ts';
import { ALL_PARTS } from './trip.fixture.ts';

/** How many kilometres of streets there are between two points, as if the earth were flat: here it makes no difference. */
function streetsBetween(from: Position, to: Position): number {
  const north = (to.latitude - from.latitude) * 111.195;
  const east = (to.longitude - from.longitude) * 111.195 * Math.cos(Math.PI / 4);

  return Math.hypot(north, east) * 1.3;
}

function minutesOf(kilometres: number, ride: boolean): number {
  return ride ? 10 + (kilometres / 15) * 60 : (kilometres / 4.5) * 60;
}

function isOpen({ from, place, to }: TripStop): boolean {
  if (place.type === 'event') {
    return from === place.time.from && to === place.time.to;
  }

  return place.open === null || place.open.some(open => open.from <= from && to <= open.to);
}

/** The rules that a day breaks. */
function brokenIn(day: PlannedDay, stay: Position | null, isLast: boolean, request: TripRequest): string[] {
  const { stops, wayBack } = day;
  const asked = request.days.find(({ date }) => date === day.date);
  const ends = [stay, ...stops.map(({ place }) => place.position)];
  const back = isLast ? null : stay;
  const parts = stops.map(({ part }) => part);
  const visits = stops.filter(({ place }) => place.type === 'visit');
  const nights = stops.filter(({ part }) => part === 'evening');
  const rides = [...stops.map(({ way }) => way), wayBack].filter(way => way?.ride).length;
  const prices = stops.reduce((sum, { place }) => sum + place.price * request.people, 0);
  const rules: Record<string, boolean> = {
    'the day is one they asked for': asked !== undefined,
    'every part is one they asked for': parts.every(part => asked?.parts.includes(part)),
    'what is missing is what they asked for and do not have':
      ALL_PARTS.filter(part => asked?.parts.includes(part) && !parts.includes(part)).join() === day.missing.join(),
    'the parts are in order': parts.every((part, index) => {
      return index === 0 || ALL_PARTS.indexOf(parts[index - 1] ?? part) <= ALL_PARTS.indexOf(part);
    }),
    'a part has one stop, and an evening two at most, of two kinds':
      new Set(parts).size === parts.length - Math.max(0, nights.length - 1) &&
      nights.length <= 2 &&
      new Set(nights.map(({ place }) => place.type)).size === nights.length,
    'every place is open the whole time': stops.every(isOpen),
    'they are there from when they arrive to when they leave': stops.every(
      ({ from, to }) => asked !== undefined && from >= asked.from && to <= asked.to && from < to,
    ),
    'every way is as long as the streets': [...stops.map(({ way }) => way), wayBack].every((way, index) => {
      const [from, to] = [ends[index] ?? null, index < stops.length ? (ends[index + 1] ?? null) : back];

      return from === null || to === null || stops.length === 0
        ? way === null
        : way !== null &&
            Math.abs(way.minutesOnFoot - minutesOf(streetsBetween(from, to), false)) < 1 &&
            way.ride === way.minutesOnFoot > 30;
    }),
    'there is time for every way': stops.every((stop, index) => {
      const before = stops[index - 1];

      return (
        before === undefined ||
        stop.from - before.to >
          minutesOf(streetsBetween(before.place.position, stop.place.position), stop.way?.ride ?? false) - 1
      );
    }),
    'nobody takes a ride between dinner and the night': stops.every((stop, index) => {
      const before = stops[index - 1]?.part;

      return stop.part !== 'evening' || (before !== 'dinner' && before !== 'evening') || stop.way?.ride === false;
    }),
    'no place comes twice on a day': new Set(stops.map(({ place }) => place.id)).size === stops.length,
    'no two visits are on the same spot': visits.every((one, index) =>
      visits.slice(index + 1).every(other => streetsBetween(one.place.position, other.place.position) > 0.129),
    ),
    'the day costs what its places and its rides do':
      Math.abs(day.total - prices - rides * request.people * 2.3) < 0.005 &&
      Math.abs(day.total - day.costs.reduce((sum, { amount }) => sum + amount, 0)) < 0.005,
  };

  return Object.entries(rules).flatMap(([rule, isKept]) => (isKept ? [] : [`${day.date}: ${rule}`]));
}

/**
 * The rules that a trip in a made-up city breaks. They are checked from scratch: nothing here comes from the code that
 * put the trip together.
 */
export function brokenRules(plan: TripPlan, request: TripRequest): string[] {
  const { days, stay, stayCosts, total } = plan;
  const once = days.flatMap(({ stops }) =>
    stops.filter(({ place }) => ['visit', 'event', 'bar'].includes(place.type)).map(({ place }) => place.id),
  );
  const nights = request.stay ? request.days.length - 1 : 0;
  const bed = stayCosts.reduce((sum, { amount }) => sum + amount, 0);
  const rules: Record<string, boolean> = {
    'there is a stay when they need one': (stay !== null) === nights > 0,
    // In a made-up city everybody pays 2 for the first night, on top of the price of the room.
    'the stay costs what its nights do':
      Math.abs(bed - (stay === null ? 0 : stay.price * nights + 2 * request.people)) < 0.005,
    'every day is there': days.map(({ date }) => date).join() === request.days.map(({ date }) => date).join(),
    'no visit, no event and no bar comes back': new Set(once).size === once.length,
    'the total is what everything costs': Math.abs(total - bed - days.reduce((sum, day) => sum + day.total, 0)) < 0.005,
    'it is within the budget': total <= request.budget,
  };

  return [
    ...Object.entries(rules).flatMap(([rule, isKept]) => (isKept ? [] : [rule])),
    ...days.flatMap((day, index) => brokenIn(day, stay?.position ?? null, index === days.length - 1, request)),
  ];
}
