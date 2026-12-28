import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { SPENDINGS } from '@/constants/spending';
import { formatMoney } from '@/helpers/amount.helper';
import { usePalette } from '@/hooks/use-palette';
import type { MoneyProps } from '@/models/money-props.model';
import { styles } from '@/styles/money.styles';

/** What the money of a plan goes to, with the amounts: they add up to its total. */
export function MoneyLegend({ spent }: MoneyProps): ReactElement {
  const { t, i18n } = useTranslation();
  const palette = usePalette();

  return (
    <View role="list" style={styles.legend}>
      {SPENDINGS.filter(({ on }) => spent[on] > 0).map(({ on, colour }) => (
        <View key={on} role="listitem" style={styles.entry}>
          <View style={[styles.dot, { backgroundColor: palette[colour] }]} />
          <Text style={[styles.word, { color: palette.soft }]}>
            {t(`section.${on}`)}{' '}
            <Text style={[styles.amount, { color: palette.ink }]}>{formatMoney(spent[on], i18n.language)}</Text>
          </Text>
        </View>
      ))}
    </View>
  );
}
