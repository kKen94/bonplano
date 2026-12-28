import { useState } from 'react';
import { cityOf, toQuestion } from '@/helpers/draft.helper';
import { useCities } from '@/hooks/use-cities';
import { useCity } from '@/hooks/use-city';
import { useDraft } from '@/hooks/use-draft';
import type { Asking } from '@/models/asked.model';

/** The question that the address of the page asks, with the city it is about. */
export function useAsked(): Asking {
  const [draft] = useDraft();
  const cities = useCities();
  // The question does not change while somebody reads its answers, whatever time it gets.
  const [openedAt] = useState(() => Date.now());
  const city = cities.status === 'ready' ? cityOf(draft, cities.value.cities) : undefined;
  const data = useCity(city?.id);

  if (cities.status !== 'ready') {
    return cities;
  }

  if (city === undefined || (draft.city !== null && draft.city !== city.id)) {
    return { status: 'unknown' };
  }

  if (data.status !== 'ready') {
    return data;
  }

  return { status: 'ready', value: { question: toQuestion(draft, city, openedAt), data: data.value } };
}
