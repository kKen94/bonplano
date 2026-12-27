import type { PropsWithChildren, ReactElement } from 'react';
import { ScrollView, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PRODUCT_NAME } from '@/constants/product';
import { usePalette } from '@/hooks/use-palette';

import type { PageProps } from '@/models/page-props.model';
import { styles } from '@/styles/page.styles';

/** What every page is drawn in: one column, with the name of the app and the title on top. */
export function Page({ title, children }: PropsWithChildren<PageProps>): ReactElement {
  const palette = usePalette();

  return (
    <SafeAreaView role="main" style={styles.page}>
      <ScrollView contentContainerStyle={styles.column} keyboardShouldPersistTaps="handled">
        <Text style={[styles.brand, { color: palette.ink }]}>{PRODUCT_NAME}</Text>
        <Text role="heading" aria-level={1} style={[styles.title, { color: palette.ink }]}>
          {title}
        </Text>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}
