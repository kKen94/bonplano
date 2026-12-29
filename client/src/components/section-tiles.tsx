import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import { Icon } from '@/components/icon';
import { SECTIONS } from '@/constants/question';
import { SECTION_LOOKS } from '@/constants/sections';
import { chosenState } from '@/helpers/chosen-state.helper';
import { useHydrated } from '@/hooks/use-hydrated';
import { usePalette } from '@/hooks/use-palette';
import type { SectionTilesProps } from '@/models/section-tiles-props.model';
import { styles } from '@/styles/section-tiles.styles';

/** The three things one can do, each in its colour when it is on. */
export function SectionTiles({ chosen, missing, onChoose }: SectionTilesProps): ReactElement {
  const { t } = useTranslation();
  const palette = usePalette();
  const hydrated = useHydrated();

  return (
    <View role="group" aria-label={t('form.want')} style={styles.tiles}>
      {SECTIONS.map(section => {
        const { icon, pastel, text } = SECTION_LOOKS[section];
        const isMissing = missing.includes(section);
        const isOn = chosen.includes(section) && !isMissing;
        const isAsleep = !hydrated || isMissing;
        const colour = isOn ? palette[text] : palette.soft;

        return (
          <Pressable
            key={section}
            role="button"
            {...chosenState(isOn)}
            disabled={isAsleep}
            onPress={() => {
              onChoose(section);
            }}
            style={[
              styles.tile,
              isOn
                ? { backgroundColor: palette[pastel], borderColor: palette[pastel] }
                : { backgroundColor: palette.card, borderColor: palette.line },
              isAsleep && styles.asleep,
            ]}
          >
            <Icon name={icon} colour={colour} size={28} />
            <Text style={[styles.word, { color: colour }]}>{t(`section.${section}`)}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
