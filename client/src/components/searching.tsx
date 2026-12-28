import type { ReactElement } from 'react';
import { Animated, Image, Text, View } from 'react-native';
import { SWING } from '@/constants/swing';
import { usePalette } from '@/hooks/use-palette';
import { useSwing } from '@/hooks/use-swing';
import type { SearchingProps } from '@/models/searching-props.model';
import { styles } from '@/styles/searching.styles';
import sweet from '../../assets/icon-front.png';

/** What a page shows until it has something: the sweet that swings, and what the app is doing. */
export function Searching({ text }: SearchingProps): ReactElement {
  const palette = usePalette();
  const rotate = useSwing().interpolate({
    inputRange: [-1, 1],
    outputRange: [`-${SWING.degrees}deg`, `${SWING.degrees}deg`],
  });

  return (
    <View role="status" style={styles.searching}>
      <Animated.View style={{ transform: [{ rotate }] }}>
        <Image accessible={false} source={sweet} style={styles.sweet} />
      </Animated.View>
      <Text style={[styles.text, { color: palette.soft }]}>{text}</Text>
    </View>
  );
}
