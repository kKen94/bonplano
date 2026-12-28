import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { LinkBox } from '@/components/link-box';
import { MoneyBar } from '@/components/money-bar';
import { ON_A_CARD } from '@/constants/cards';
import { formatMoney } from '@/helpers/amount.helper';
import { cardLines } from '@/helpers/card-lines.helper';
import { billOf } from '@/helpers/plan-bill.helper';
import { titleOf } from '@/helpers/plan-words.helper';
import { usePalette } from '@/hooks/use-palette';
import type { PlanCardProps } from '@/models/plan-card-props.model';
import { styles } from '@/styles/plan-card.styles';

/** One of the proposals, at a glance: what it is, what it costs and what is in it. */
export function PlanCard({ plan, data, href, best }: PlanCardProps): ReactElement {
  const { t, i18n } = useTranslation();
  const palette = usePalette();
  const { spent, total } = billOf(plan);
  const more = plan.days.length - ON_A_CARD.days;

  return (
    <LinkBox href={href} style={[styles.card, { backgroundColor: palette.card }]}>
      {best ? (
        <View style={[styles.tag, { backgroundColor: palette.tag }]}>
          <Text style={[styles.tagText, { color: palette.onTag }]}>{t('plans.recommended')}</Text>
        </View>
      ) : null}
      <View style={styles.top}>
        <Text style={[styles.title, styles.name, { color: palette.ink }]}>{titleOf(plan, data, t)}</Text>
        <Text style={[styles.title, { color: palette.ink }]}>{formatMoney(total, i18n.language)}</Text>
      </View>
      <MoneyBar spent={spent} />
      {cardLines(plan, data, t, i18n.language).map(({ key, when, what }) => (
        <View key={key} style={styles.line}>
          <Text style={[styles.when, { color: palette.soft }]}>{when}</Text>
          <Text numberOfLines={1} style={[styles.what, { color: palette.ink }]}>
            {what}
          </Text>
        </View>
      ))}
      {more > 0 ? (
        <Text style={[styles.when, { color: palette.soft }]}>{t('plan.moreDays', { count: more })}</Text>
      ) : null}
    </LinkBox>
  );
}
