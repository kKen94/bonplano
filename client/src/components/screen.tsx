import type { PropsWithChildren, ReactElement } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePalette } from '@/hooks/use-palette';
import type { ScreenProps } from '@/models/screen-props.model';
import { styles } from '@/styles/screen.styles';

/** What every page is drawn in: one column, with room at the bottom for what does not move. */
export function Screen({ dock, children }: PropsWithChildren<ScreenProps>): ReactElement {
  const palette = usePalette();

  return (
    <SafeAreaView role="main" style={styles.page}>
      <ScrollView contentContainerStyle={styles.column} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
      {dock ? <View style={[styles.dock, { backgroundColor: palette.ground }]}>{dock}</View> : null}
    </SafeAreaView>
  );
}
