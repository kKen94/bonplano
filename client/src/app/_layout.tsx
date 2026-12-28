import { useFonts } from 'expo-font';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { hideAsync, preventAutoHideAsync } from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { type ReactElement, useEffect, useState } from 'react';
import { BrokenPage } from '@/components/broken-page';
import '@/i18n';
import { MemoryContext } from '@/constants/memory-context';
import { PRODUCT_NAME } from '@/constants/product';
import { createMemory } from '@/helpers/memory.helper';
import { useAppLanguage } from '@/hooks/use-app-language';
import { usePalette } from '@/hooks/use-palette';
import { useSentReports } from '@/hooks/use-sent-reports';
import { FONT_FILES } from '@/theme/fonts';

void preventAutoHideAsync();

/** What every page has around it: the fonts, the colour behind it, the phone's status bar, and what to show if it breaks. */
export default function RootLayout(): ReactElement | null {
  const [loaded, error] = useFonts(FONT_FILES);
  const palette = usePalette();
  const [memory] = useState(createMemory);
  useAppLanguage();
  useSentReports(memory.reports);
  // Without its fonts the app is less pretty, and works all the same.
  const ready = loaded || error !== null;

  useEffect(() => {
    if (ready) {
      void hideAsync();
    }
  }, [ready]);

  if (!ready) {
    return null;
  }

  return (
    <ThemeProvider value={{ ...DefaultTheme, colors: { ...DefaultTheme.colors, background: palette.ground } }}>
      <StatusBar style="auto" />
      <MemoryContext value={memory}>
        <Stack unstable_screenErrorBoundary={BrokenPage} screenOptions={{ headerShown: false, title: PRODUCT_NAME }} />
      </MemoryContext>
    </ThemeProvider>
  );
}
