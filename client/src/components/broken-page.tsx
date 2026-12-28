import { reloadAppAsync } from 'expo';
import type { ErrorBoundaryProps } from 'expo-router';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Text } from 'react-native';
import { Action } from '@/components/action';
import { Page } from '@/components/page';
import { usePalette } from '@/hooks/use-palette';
import { useTabTitle } from '@/hooks/use-tab-title';
import { styles } from '@/styles/broken-page.styles';

/**
 * What there is in the place of a page that breaks, or whose file does not arrive: without it there would be nothing at
 * all. The layout gives it to the router for every page: a page whose file is missing could not give it by itself.
 */
export function BrokenPage({ error }: ErrorBoundaryProps): ReactElement {
  const { t } = useTranslation();
  const palette = usePalette();
  // In a browser each page has a file of its own. It does not arrive without a connection, nor when the site has been
  // published again since this one was opened: Expo gives this name to the error.
  const isMissing = error.name === 'AsyncRequireError';
  const title = t(isMissing ? 'broken.notArrived' : 'broken.title');
  useTabTitle(title);

  return (
    <Page title={title}>
      <Text role="alert" style={[styles.why, { color: palette.soft }]}>
        {t(isMissing ? 'loading.failedWhy' : 'broken.why')}
      </Text>
      <Action
        look="main"
        label={t('broken.again')}
        onPress={() => {
          // Everything that was in memory goes with it: what broke the page may have been there.
          void reloadAppAsync();
        }}
      />
      <Action look="second" label={t('notFound.back')} href="/" leads="back" />
    </Page>
  );
}
