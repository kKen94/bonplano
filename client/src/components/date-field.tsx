import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { MonthCalendar } from '@/components/month-calendar';
import { Opener } from '@/components/opener';
import { LONG_DAY } from '@/constants/date-formats';
import { formatDay } from '@/helpers/calendar.helper';
import { capital } from '@/helpers/capital.helper';
import type { DateFieldProps } from '@/models/date-field-props.model';

/** The day: touch it, and a calendar opens under it. */
export function DateField({ value, first, last, onChange }: DateFieldProps): ReactElement {
  const { t, i18n } = useTranslation();

  return (
    <Opener
      title={t('form.date')}
      value={value === null ? t('form.nextSaturday') : capital(formatDay(value, i18n.language, LONG_DAY))}
      disabled={value === null}
    >
      {close => (
        <MonthCalendar
          chosen={value ?? first}
          first={first}
          last={last}
          onChoose={date => {
            onChange(date);
            close();
          }}
        />
      )}
    </Opener>
  );
}
