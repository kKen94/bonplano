import { closedHere } from '@/helpers/kept-reports.helper';
import { useAsked } from '@/hooks/use-asked';
import { useReports } from '@/hooks/use-reports';
import type { Asking } from '@/models/asked.model';

/**
 * The question that the address of the page asks, for who looks for something new: what this phone found closed is left
 * out. The page of one plan does not do it, or the plan that somebody was sent would be another one here.
 */
export function useAskedNow(): Asking {
  const asking = useAsked();
  const kept = useReports();

  if (asking.status !== 'ready') {
    return asking;
  }

  const { data, question } = asking.value;
  const without = [...new Set([...question.without, ...closedHere(kept, question.city)])];

  return { status: 'ready', value: { data, question: { ...question, without } } };
}
