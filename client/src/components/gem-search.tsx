import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Credit } from '@/components/credit';
import { SearchField } from '@/components/search-field';
import { TextButton } from '@/components/text-button';
import { findByName } from '@/helpers/find-by-name.helper';
import { whereIs } from '@/helpers/gem-draft.helper';
import { whenReady } from '@/helpers/loading.helper';
import { useMap } from '@/hooks/use-map';
import type { GemPlaceProps } from '@/models/gem-form-props.model';

/** Looks for a place among the ones that the map has in a city. */
export function GemSearch({ form, city }: GemPlaceProps): ReactElement {
  const { t } = useTranslation();
  const map = useMap(city.id);
  const { change, draft } = form;
  const { typed } = draft;
  const found = whenReady(map, ({ places }) => findByName(places, typed));

  return (
    <>
      <SearchField
        label={t('gem.name')}
        typed={typed}
        found={whenReady(found, places => places.map(place => ({ ...place, about: whereIs(place, t) })))}
        wait={t('gem.wait')}
        nothing={t('gem.nothing')}
        onType={text => {
          change({ typed: text });
        }}
        onPick={({ about, id, name }) => {
          change({ place: { id, name, about } });
        }}
      >
        <TextButton
          label={t('gem.notThere')}
          onPress={() => {
            change({ written: { name: typed, street: '' } });
          }}
        />
      </SearchField>
      {map.status === 'ready' ? <Credit title={t('sources.places')} attribution={map.value.attribution} /> : null}
    </>
  );
}
