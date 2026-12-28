import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Text } from 'react-native';
import { Choices } from '@/components/choices';
import { DateField } from '@/components/date-field';
import { Field } from '@/components/field';
import { NumberField } from '@/components/number-field';
import { PickField } from '@/components/pick-field';
import { TripFields } from '@/components/trip-fields';
import { DAYS_AHEAD, LENGTHS, MAX_PEOPLE } from '@/constants/question';
import { addDays } from '@/helpers/calendar.helper';
import { usePalette } from '@/hooks/use-palette';
import type { FormFieldsProps } from '@/models/form-fields-props.model';
import { styles } from '@/styles/field.styles';

/** For how long, where, when and in how many. */
export function WhenFields({ form }: FormFieldsProps): ReactElement {
  const { t } = useTranslation();
  const palette = usePalette();
  const { change, cities, draft, place, question } = form;
  const { length, people } = draft;
  const today = place?.today ?? '';

  return (
    <>
      <Choices
        label={t('form.length')}
        look="segments"
        options={LENGTHS.map(value => ({ value, label: t(`length.${value}`) }))}
        chosen={[length]}
        onChoose={value => {
          change({ length: value });
        }}
      />
      {place !== null && cities.length > 1 ? (
        <PickField
          title={t('form.city')}
          options={cities.map(({ id, name }) => ({ value: id, label: name }))}
          chosen={place.city.id}
          onChoose={city => {
            change({ city });
          }}
        />
      ) : (
        <Field inline title={t('form.city')}>
          <Text style={[styles.answer, { color: palette.ink }]}>{place === null ? '…' : place.city.name}</Text>
        </Field>
      )}
      <DateField
        value={question === null ? null : question.date}
        first={today}
        last={today === '' ? today : addDays(today, DAYS_AHEAD)}
        onChange={date => {
          change({ date });
        }}
      />
      {length === 'trip' ? <TripFields form={form} /> : null}
      <NumberField
        title={t('form.people')}
        value={people}
        least={1}
        most={MAX_PEOPLE}
        less={t('form.peopleLess')}
        more={t('form.peopleMore')}
        onChange={value => {
          change({ people: value });
        }}
      />
    </>
  );
}
