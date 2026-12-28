import { useLocalSearchParams } from 'expo-router';
import { NO_PARAMS } from '@/constants/question';
import { useHydrated } from '@/hooks/use-hydrated';
import type { AddressParams } from '@/models/address-params.model';

/**
 * What the address of the page says. A page of the site is written without one: until it is alive there is nothing, and
 * what is drawn is the same for everybody.
 */
export function useParams(): AddressParams {
  // The router makes new ones at every drawing. These change only with the address, and so does what is worked out of them.
  const written = JSON.stringify(useLocalSearchParams());
  const params = JSON.parse(written) as AddressParams;

  return useHydrated() ? params : NO_PARAMS;
}
