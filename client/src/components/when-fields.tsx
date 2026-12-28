import { addDays } from 'core';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Choices } from '@/components/choices';
import { CityField } from '@/components/city-field';
import { DateField } from '@/components/date-field';
import { NumberField } from '@/components/number-field';
import { TripFields } from '@/components/trip-fields';
import { DAYS_AHEAD, LENGTHS, MAX_PEOPLE } from '@/constants/question';
import type { FormFieldsProps } from '@/models/form-fields-props.model';

/** For how long, where, when and in how many. */
export function WhenFields({ form }: FormFieldsProps): ReactElement {
  const { t } = useTranslation();
  const { change, draft, place, question } = form;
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
      <CityField form={form} />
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
