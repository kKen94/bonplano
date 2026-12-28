import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Choices } from '@/components/choices';
import { SHORT_DAY } from '@/constants/date-formats';
import { formatDay } from '@/helpers/calendar.helper';
import { capital } from '@/helpers/capital.helper';
import type { DayChipsProps } from '@/models/day-chips-props.model';

/** The days of a trip: the page shows one at a time. */
export function DayChips({ days, shown, onShow }: DayChipsProps): ReactElement {
  const { t, i18n } = useTranslation();

  return (
    <Choices
      label={t('plan.days')}
      look="chips"
      options={days.map(({ date }) => ({ value: date, label: capital(formatDay(date, i18n.language, SHORT_DAY)) }))}
      chosen={[shown]}
      onChoose={onShow}
    />
  );
}
