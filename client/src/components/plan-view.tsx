import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { DayChips } from '@/components/day-chips';
import { DayPlan } from '@/components/day-plan';
import { PlanMoney } from '@/components/plan-money';
import { StayRow } from '@/components/stay-row';
import { LONG_DAY } from '@/constants/date-formats';
import { formatMoney } from '@/helpers/amount.helper';
import { formatDay } from '@/helpers/calendar.helper';
import { capital } from '@/helpers/capital.helper';
import { billOf } from '@/helpers/plan-bill.helper';
import { usePalette } from '@/hooks/use-palette';
import type { PlanViewProps } from '@/models/plan-view-props.model';
import { styles } from '@/styles/plan-view.styles';

/** A plan: what it costs, where one sleeps and what one does, a day at a time. */
export function PlanView({ use, day, onShowDay }: PlanViewProps): ReactElement {
  const { i18n } = useTranslation();
  const palette = usePalette();
  const { plan, question } = use;
  const bill = billOf(plan);
  const isTrip = question.length === 'trip';
  const shown = Math.max(
    0,
    plan.days.findIndex(({ date }) => date === day),
  );
  const stay = plan.stay === null ? null : <StayRow use={use} stay={plan.stay} amount={bill.spent.sleep} />;

  return (
    <>
      <PlanMoney question={question} plan={plan} bill={bill} />
      {isTrip ? stay : null}
      {bill.days.slice(shown, shown + 1).map(({ planned, stops, total }) => (
        <View key={planned.date} style={styles.day}>
          {isTrip ? (
            <>
              <DayChips days={plan.days} shown={planned.date} onShow={onShowDay} />
              <View style={styles.title}>
                <Text role="heading" aria-level={2} style={[styles.date, { color: palette.ink }]}>
                  {capital(formatDay(planned.date, i18n.language, LONG_DAY))}
                </Text>
                <Text style={[styles.total, { color: palette.ink }]}>{formatMoney(total, i18n.language)}</Text>
              </View>
            </>
          ) : null}
          <DayPlan use={use} day={planned} amounts={stops} />
        </View>
      ))}
      {isTrip ? null : stay}
    </>
  );
}
