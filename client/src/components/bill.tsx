import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { formatPrice } from '@/helpers/amount.helper';
import { usePalette } from '@/hooks/use-palette';
import type { BillProps } from '@/models/bill-props.model';
import { styles } from '@/styles/stop-details.styles';

/** What a place costs, line by line: what comes on top of the price is there too. */
export function Bill({ costs, sunk }: BillProps): ReactElement {
  const { t, i18n } = useTranslation();
  const palette = usePalette();

  return (
    <View
      role="list"
      aria-label={t('stop.bill')}
      style={[styles.bill, { backgroundColor: sunk ? palette.well : palette.card }]}
    >
      {costs.map(({ name, amount }) => (
        <View key={name} role="listitem" style={styles.cost}>
          <Text style={[styles.fact, { color: palette.ink }]}>{t(`cost.${name}`)}</Text>
          <Text style={[styles.amount, { color: palette.ink }]}>{formatPrice(amount, i18n.language)}</Text>
        </View>
      ))}
    </View>
  );
}
