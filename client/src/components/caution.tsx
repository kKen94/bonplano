import type { ReactElement } from 'react';
import { Text, View } from 'react-native';
import { Icon } from '@/components/icon';
import { usePalette } from '@/hooks/use-palette';
import type { CautionProps } from '@/models/caution-props.model';
import { styles } from '@/styles/caution.styles';

/** Something that should not be missed among the rest. */
export function Caution({ text }: CautionProps): ReactElement {
  const palette = usePalette();

  return (
    <View style={[styles.box, { backgroundColor: palette.offer }]}>
      <Icon name="info" colour={palette.ink} size={22} />
      <Text style={[styles.text, { color: palette.ink }]}>{text}</Text>
    </View>
  );
}
