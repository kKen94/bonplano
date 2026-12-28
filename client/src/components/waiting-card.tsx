import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { usePalette } from '@/hooks/use-palette';
import { styles } from '@/styles/plan-card.styles';

/** Where the next proposal will be, while the app looks for it. */
export function WaitingCard(): ReactElement {
  const { t } = useTranslation();
  const palette = usePalette();

  return (
    <View style={[styles.card, styles.waiting, { borderColor: palette.line }]}>
      <Text style={[styles.what, styles.centred, { color: palette.soft }]}>{t('plans.searching')}</Text>
    </View>
  );
}
