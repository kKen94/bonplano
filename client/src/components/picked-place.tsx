import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { Arrival } from '@/components/arrival';
import { TextButton } from '@/components/text-button';
import { usePalette } from '@/hooks/use-palette';
import type { PickedPlaceProps } from '@/models/picked-place-props.model';
import { styles } from '@/styles/gem.styles';

/** The place that somebody picked from the list, with the way to pick another. */
export function PickedPlace({ name, about, onChange }: PickedPlaceProps): ReactElement {
  const { t } = useTranslation();
  const palette = usePalette();

  return (
    <Arrival label={name}>
      <View style={[styles.picked, { backgroundColor: palette.card, borderColor: palette.line }]}>
        <Text style={[styles.name, { color: palette.ink }]}>{name}</Text>
        {about === '' ? null : <Text style={[styles.about, { color: palette.soft }]}>{about}</Text>}
        <TextButton label={t('gem.another')} onPress={onChange} />
      </View>
    </Arrival>
  );
}
