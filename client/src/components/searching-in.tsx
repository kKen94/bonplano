import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Searching } from '@/components/searching';
import type { SearchingInProps } from '@/models/searching-in-props.model';

/** What to look at until there is a proposal: how much the app is comparing, and where. */
export function SearchingIn({ files }: SearchingInProps): ReactElement {
  const { t } = useTranslation();
  const city = files.city.name;
  const places = files.places.length;
  const stays = files.stays.length;
  const events = files.events.length + files.exhibitions.length;

  // Nobody says "0 beds": what the app does not know there is not in the sentence.
  if (stays === 0) {
    const text = events === 0 ? 'loading.comparingPlaces' : 'loading.comparingEvents';

    return <Searching text={t(text, { city, places, events })} />;
  }

  return (
    <Searching
      text={t(events === 0 ? 'loading.comparingBeds' : 'loading.comparing', { city, places, stays, events })}
    />
  );
}
