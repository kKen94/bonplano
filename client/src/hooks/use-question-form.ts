import { nowIn } from '@/helpers/clock.helper';
import { cityOf, toQuestion, withoutThePast } from '@/helpers/draft.helper';
import { useCities } from '@/hooks/use-cities';
import { useCity } from '@/hooks/use-city';
import { useDraft } from '@/hooks/use-draft';
import { useMinute } from '@/hooks/use-minute';
import type { QuestionForm } from '@/models/question-form.model';

/** Follows the form while somebody fills it. The files of the city arrive in the meantime: the next page finds them. */
export function useQuestionForm(): QuestionForm {
  const [written, change] = useDraft();
  const cities = useCities();
  const minute = useMinute();
  const city = cities.status === 'ready' ? cityOf(written, cities.value) : undefined;
  const data = useCity(city?.id);
  const common = {
    change,
    cities: cities.status === 'ready' ? cities.value : [],
    trouble: [cities, data].find(loading => loading.status === 'failed') ?? null,
  };

  if (city === undefined || minute === null) {
    return { ...common, draft: written, place: null, question: null };
  }

  const draft = withoutThePast(written, city, minute);

  return {
    ...common,
    draft,
    place: { city, today: nowIn(city.timeZone, minute).date },
    question: toQuestion(draft, city, minute),
  };
}
