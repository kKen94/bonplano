import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { Choices } from '@/components/choices';
import { CitySearch } from '@/components/city-search';
import { Field } from '@/components/field';
import { Opener } from '@/components/opener';
import { usePalette } from '@/hooks/use-palette';
import type { FormFieldsProps } from '@/models/form-fields-props.model';
import { styles } from '@/styles/field.styles';

/** Where: the cities that are ready, and the way to ask for another one. */
export function CityField({ form }: FormFieldsProps): ReactElement {
  const { t } = useTranslation();
  const palette = usePalette();
  const { change, cities, place, world } = form;
  const title = t('form.city');

  if (place === null || (cities.length < 2 && world === null)) {
    return (
      <Field inline title={title}>
        <Text style={[styles.answer, { color: palette.ink }]}>{place === null ? '…' : place.city.name}</Text>
      </Field>
    );
  }

  return (
    <Opener title={title} value={place.city.name}>
      {close => {
        const pick = (city: string): void => {
          change({ city });
          close();
        };

        return (
          <View style={styles.under}>
            <Choices
              label={title}
              look="chips"
              options={cities.map(({ id, name }) => ({ value: id, label: name }))}
              chosen={[place.city.id]}
              onChoose={pick}
            />
            {world === null ? null : <CitySearch cities={cities} world={world} onPick={pick} />}
          </View>
        );
      }}
    </Opener>
  );
}
