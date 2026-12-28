import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Choices } from '@/components/choices';
import { Field } from '@/components/field';
import { STAY_KINDS } from '@/constants/question';
import { toggledButOne } from '@/helpers/form.helper';
import type { FormFieldsProps } from '@/models/form-fields-props.model';

/** Where they would sleep. At least one stays on. */
export function BedField({ form: { change, draft } }: FormFieldsProps): ReactElement {
  const { t } = useTranslation();
  const { stayKinds } = draft;

  return (
    <Field title={t('form.stayKinds')}>
      <Choices
        label={t('form.stayKinds')}
        look="chips"
        options={STAY_KINDS.map(value => ({ value, label: t(`bed.${value}`) }))}
        chosen={stayKinds}
        onChoose={kind => {
          change({ stayKinds: toggledButOne(stayKinds, kind, STAY_KINDS) });
        }}
      />
    </Field>
  );
}
