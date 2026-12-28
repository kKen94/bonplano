import { type ReactElement, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Text } from 'react-native';
import { CityRequest } from '@/components/city-request';
import { Credit } from '@/components/credit';
import { SearchField } from '@/components/search-field';
import { cityOption } from '@/helpers/city-options.helper';
import { findCities, isTooShort } from '@/helpers/find-by-name.helper';
import { whenReady } from '@/helpers/loading.helper';
import { usePalette } from '@/hooks/use-palette';
import { useWorld } from '@/hooks/use-world';
import type { CitySearchProps } from '@/models/city-search-props.model';
import type { FoundOption } from '@/models/search-field-props.model';
import { styles } from '@/styles/field.styles';

/** Looks for a city among all the ones of the world. The app has something to propose only in some of them. */
export function CitySearch({ cities, world, onPick }: CitySearchProps): ReactElement {
  const { t, i18n } = useTranslation();
  const palette = usePalette();
  const [typed, setTyped] = useState('');
  const [missing, setMissing] = useState<FoundOption | null>(null);
  const list = useWorld(typed);

  if (missing !== null) {
    return (
      <CityRequest
        city={missing}
        onBack={() => {
          setMissing(null);
        }}
      />
    );
  }

  return (
    <>
      <Text style={[styles.answer, { color: palette.ink }]}>{t('city.search')}</Text>
      <SearchField
        label={t('city.search')}
        typed={typed}
        found={whenReady(list, ({ cities: some, countries }) =>
          findCities(some, typed).map(city => cityOption(city, countries, t, i18n.language)),
        )}
        wait={t('city.wait')}
        nothing={t(isTooShort(typed) ? 'city.short' : 'city.nothing')}
        onType={setTyped}
        onPick={option => {
          const ready = cities.find(({ onMap }) => onMap === option.id);

          if (ready === undefined) {
            setMissing(option);
          } else {
            onPick(ready.id);
          }
        }}
      />
      <Credit title={t('city.list')} attribution={world} />
    </>
  );
}
