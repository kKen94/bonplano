import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Searching } from '@/components/searching';
import type { SearchingInProps } from '@/models/searching-in-props.model';

/** What to look at until there is a proposal: how much the app is comparing, and where. */
export function SearchingIn({ files }: SearchingInProps): ReactElement {
  const { t } = useTranslation();
  const { city, events, exhibitions, places, stays } = files;

  return (
    <Searching
      text={t('loading.comparing', {
        city: city.name,
        places: places.length,
        stays: stays.length,
        events: events.length + exhibitions.length,
      })}
    />
  );
}
