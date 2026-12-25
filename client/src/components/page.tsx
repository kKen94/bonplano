import type { PropsWithChildren, ReactElement } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PRODUCT_NAME } from '@/constants/product';
import { usePalette } from '@/hooks/use-palette';
import { FONTS } from '@/theme/fonts';

interface PageProps {
  readonly title: string;
}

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

const styles = StyleSheet.create({
  brand: { fontFamily: FONTS.title, fontSize: 20 },
  // As wide as a phone on its side: a longer line is harder to read.
  column: { alignSelf: 'center', gap: 16, maxWidth: 520, padding: 20, width: '100%' },
  page: { flex: 1 },
  title: { fontFamily: FONTS.title, fontSize: 32, lineHeight: 38, marginTop: 24 },
});
