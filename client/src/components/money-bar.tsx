import type { ReactElement } from 'react';
import { View } from 'react-native';
import { SPENDINGS } from '@/constants/spending';
import { usePalette } from '@/hooks/use-palette';
import type { MoneyProps } from '@/models/money-props.model';
import { styles } from '@/styles/money.styles';

/** Where the money of a plan goes, at a glance. The amounts are written beside it: who hears the app has those. */
export function MoneyBar({ spent }: MoneyProps): ReactElement {
  const palette = usePalette();

  return (
    <View aria-hidden style={styles.bar}>
      {SPENDINGS.filter(({ on }) => spent[on] > 0).map(({ on, colour }) => (
        <View key={on} style={[styles.part, { backgroundColor: palette[colour], flexGrow: spent[on] }]} />
      ))}
    </View>
  );
}
