import { type ComponentRef, type PropsWithChildren, type ReactElement, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import { Icon } from '@/components/icon';
import { SECTION_LOOKS } from '@/constants/sections';
import { formatMoney } from '@/helpers/amount.helper';
import { usePalette } from '@/hooks/use-palette';
import type { PlaceRowProps } from '@/models/place-row-props.model';
import { styles } from '@/styles/place-row.styles';

/** A place of a plan: touch it, and why it is there opens under it. */
export function PlaceRow(props: PropsWithChildren<PlaceRowProps>): ReactElement {
  const { section, icon, when, name, what, amount, estimated, open, arrived, onCard, onToggle, children } = props;
  const { t, i18n } = useTranslation();
  const palette = usePalette();
  const buttonRef = useRef<ComponentRef<typeof Pressable>>(null);
  const { pastel, text } = SECTION_LOOKS[section];

  useEffect(() => {
    if (arrived) {
      buttonRef.current?.focus();
    }
  }, [arrived]);

  return (
    <View>
      <Pressable ref={buttonRef} role="button" aria-expanded={open} onPress={onToggle} style={styles.row}>
        <View style={[styles.dot, { backgroundColor: palette[pastel] }]}>
          <Icon name={icon} colour={palette[text]} size={20} />
        </View>
        <View style={styles.words}>
          <Text style={[styles.soft, { color: palette.soft }]}>{when}</Text>
          <Text style={[styles.name, { color: palette.ink }]}>{name}</Text>
          {what === '' ? null : <Text style={[styles.soft, { color: palette.soft }]}>{what}</Text>}
        </View>
        <View style={styles.money}>
          <Text style={[styles.name, { color: palette.ink }]}>
            {amount === 0 ? t('plan.free') : formatMoney(amount, i18n.language)}
          </Text>
          {estimated && amount > 0 ? (
            <Text style={[styles.soft, { color: palette.soft }]}>{t('plan.estimate')}</Text>
          ) : null}
          <Icon name={open ? 'shut' : 'open'} colour={palette.soft} size={20} />
        </View>
      </Pressable>
      {!open ? null : onCard ? (
        <View style={styles.onCard}>{children}</View>
      ) : (
        <View style={styles.under}>
          <View style={styles.margin} />
          <View style={[styles.beside, { backgroundColor: palette.ground }]}>{children}</View>
        </View>
      )}
    </View>
  );
}
