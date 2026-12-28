import { addDays } from 'core';
import { use } from 'react';
import { MemoryContext } from '@/constants/memory-context';
import { DAYS_TO_SAY } from '@/constants/reports';
import { nowIn, roundTime } from '@/helpers/clock.helper';
import { findKept } from '@/helpers/kept-reports.helper';
import { useMinute } from '@/hooks/use-minute';
import { useReports } from '@/hooks/use-reports';
import type { Closure } from '@/models/closure.model';
import type { PlanInUse } from '@/models/plan-in-use.model';
import type { NewReport } from '@/models/reports.model';

/**
 * Lets somebody say that a stop was closed.
 *
 * @param use the plan.
 * @param date the day of the stop, or null for the stay.
 * @param id the stop.
 * @returns null when nobody can say it: it is an event or a bed, the day has not come, or it is long past.
 */
export function useClosure({ data, plan }: PlanInUse, date: string | null, id: string): Closure | null {
  const { reports } = use(MemoryContext);
  const kept = useReports();
  const minute = useMinute();
  const { city, places } = data.files;
  const listed = places.find(place => place.id === id);
  const stop = plan.days.find(day => day.date === date)?.stops.find(({ place }) => place.id === id);

  if (date === null || minute === null || listed === undefined || stop === undefined) {
    return null;
  }

  const today = nowIn(city.timeZone, minute).date;

  if (date > today || date < addDays(today, -DAYS_TO_SAY)) {
    return null;
  }

  const report: NewReport = { kind: 'closure', city: city.id, place: id, date, at: roundTime(stop.from) };
  const said = findKept(kept, report);

  return {
    isSaid: said !== undefined,
    say: () => {
      reports.add(report, listed.name, today);
    },
    takeBack:
      said?.step === 'waiting'
        ? () => {
            reports.forget(said.report.id);
          }
        : null,
  };
}
