import { useRouter } from 'expo-router';
import { MOST_SWAPS } from '@/constants/question';
import { paramOf } from '@/helpers/question-address.helper';
import { readSwaps, writeSwaps } from '@/helpers/swaps.helper';
import { useParams } from '@/hooks/use-params';
import type { ShownPlan } from '@/models/shown-plan.model';

/**
 * Which proposal the page shows, which day of it, and what was changed in it. Like the question it is in the address, so
 * the plan that somebody made can be opened again and sent to a friend.
 */
export function useShownPlan(): ShownPlan {
  const router = useRouter();
  const params = useParams();
  const swaps = readSwaps(paramOf(params, 'changes'));

  return {
    number: Number(paramOf(params, 'n')) || 1,
    day: paramOf(params, 'day'),
    swaps,
    showDay: date => {
      router.setParams({ day: date });
    },
    swap:
      swaps.length < MOST_SWAPS
        ? swap => {
            router.setParams({ changes: writeSwaps([...swaps, swap]) });
          }
        : null,
  };
}
