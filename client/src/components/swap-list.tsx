import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import { Icon } from '@/components/icon';
import { SECTION_LOOKS } from '@/constants/sections';
import { formatChange } from '@/helpers/amount.helper';
import { usePalette } from '@/hooks/use-palette';
import type { SwapListProps } from '@/models/swap-list-props.model';
import { styles } from '@/styles/swap-list.styles';

/** What could be there instead of a stop: touch one, and the plan changes. */
export function SwapList({ name, options, sunk, onPick }: SwapListProps): ReactElement {
  const { t, i18n } = useTranslation();
  const palette = usePalette();

  if (options.length === 0) {
    return (
      <Text role="status" style={[styles.words, { color: palette.soft }]}>
        {t('stop.changeNone')}
      </Text>
    );
  }

  return (
    <View role="group" aria-label={t('stop.instead', { name })} style={styles.list}>
      <Text style={[styles.words, { color: palette.soft }]}>{t('stop.instead', { name })}</Text>
      {options.map(({ id, section, icon, name: other, what, more }) => (
        <Pressable
          key={id}
          role="button"
          onPress={() => {
            onPick(id);
          }}
          style={[styles.option, { backgroundColor: sunk ? palette.well : palette.card }]}
        >
          <View style={[styles.dot, { backgroundColor: palette[SECTION_LOOKS[section].pastel] }]}>
            <Icon name={icon} colour={palette[SECTION_LOOKS[section].text]} size={18} />
          </View>
          <View style={styles.about}>
            <Text style={[styles.name, { color: palette.ink }]}>{other}</Text>
            <Text style={[styles.words, { color: palette.soft }]}>{what}</Text>
          </View>
          <Text style={[styles.name, styles.more, { color: palette.ink }]}>
            {more === 0 ? t('stop.samePrice') : formatChange(more, i18n.language)}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
