import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { NumberField } from '@/components/number-field';
import { PickField } from '@/components/pick-field';
import { MAX_NIGHTS, MOMENTS } from '@/constants/question';
import type { FormFieldsProps } from '@/models/form-fields-props.model';

/** What only a trip has: how many nights it lasts, and when somebody gets there and leaves. */
export function TripFields({ form: { change, draft } }: FormFieldsProps): ReactElement {
  const { t } = useTranslation();
  const { arrive, leave, nights } = draft;
  const moments = MOMENTS.map(value => ({ value, label: t(`moment.${value}`) }));

  return (
    <>
      <NumberField
        title={t('form.nights')}
        value={nights}
        least={1}
        most={MAX_NIGHTS}
        less={t('form.nightsLess')}
        more={t('form.nightsMore')}
        onChange={value => {
          change({ nights: value });
        }}
      />
      <PickField
        title={t('form.arrive')}
        options={moments}
        chosen={arrive}
        onChoose={value => {
          change({ arrive: value });
        }}
      />
      <PickField
        title={t('form.leave')}
        options={moments}
        chosen={leave}
        onChoose={value => {
          change({ leave: value });
        }}
      />
    </>
  );
}
