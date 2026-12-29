import { leftover } from 'core';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { MoneyBar } from '@/components/money-bar';
import { MoneyLegend } from '@/components/money-legend';
import { formatMoney } from '@/helpers/amount.helper';
import { asksForBed } from '@/helpers/form.helper';
import { usePalette } from '@/hooks/use-palette';
import type { PlanMoneyProps } from '@/models/plan-money-props.model';
import { styles } from '@/styles/plan-money.styles';

/** What a plan costs, all of it, and where the money goes. What nobody knows for sure is said here too. */
export function PlanMoney({ question, plan, bill }: PlanMoneyProps): ReactElement {
  const { t, i18n } = useTranslation();
  const palette = usePalette();
  const { budget, people } = question;
  const { estimated, spent, total } = bill;
  const money = (amount: number): string => formatMoney(amount, i18n.language);
  const missing = [
    ...(plan.stay === null && asksForBed(question) ? [t('plan.bedNotIncluded')] : []),
    ...(plan.ridesNotIncluded ? [t('plan.ridesNotIncluded')] : []),
    ...(plan.stay?.charges === null ? [t('plan.taxNotIncluded')] : []),
  ];
  const notes = [
    ...(leftover(budget, total) === 'none' ? [] : [t('plan.left', { left: money(budget - total) })]),
    ...(estimated === 0 ? [] : [t('plan.estimated', { amount: money(estimated) })]),
    ...missing,
  ];

  return (
    <View style={styles.money}>
      <Text style={[styles.words, { color: palette.soft }]}>
        <Text style={[styles.total, { color: palette.ink }]}>{money(total)}</Text>{' '}
        {t(missing.length === 0 ? 'plan.total' : 'plan.totalNotAll', { count: people })}
      </Text>
      <MoneyBar spent={spent} />
      <MoneyLegend spent={spent} />
      {notes.map(note => (
        <Text key={note} style={[styles.note, { color: palette.soft }]}>
          {note}
        </Text>
      ))}
    </View>
  );
}
