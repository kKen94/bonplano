import { nowIn } from '@/helpers/clock.helper';
import { soonestIn } from '@/helpers/draft.helper';
import { useMinute } from '@/hooks/use-minute';
import type { Asked } from '@/models/asked.model';
import type { Lateness } from '@/models/lateness.model';

/** How a question stands beside the clock of its city: somebody can open it hours later, or the day after. */
export function useLateness({ data, question }: Asked): Lateness {
  const minute = useMinute();

  if (minute === null) {
    return { over: false, askAgainFrom: null };
  }

  const { timeZone } = data.files.city;
  const now = nowIn(timeZone, minute);

  return {
    over: question.date < now.date,
    askAgainFrom: question.since !== null && now.minutes > question.since ? soonestIn(timeZone, minute) : null,
  };
}
