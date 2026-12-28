import { reloadAppAsync } from 'expo';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Text } from 'react-native';
import { Action } from '@/components/action';
import { Page } from '@/components/page';
import { usePalette } from '@/hooks/use-palette';
import { useTabTitle } from '@/hooks/use-tab-title';
import { styles } from '@/styles/broken-page.styles';

/**
 * What there is in the place of a page that breaks: without it there would be nothing at all. Every page gives it to the
 * router as its `ErrorBoundary`.
 */
export function BrokenPage(): ReactElement {
  const { t } = useTranslation();
  const palette = usePalette();
  useTabTitle(t('broken.title'));

  return (
    <Page title={t('broken.title')}>
      <Text role="alert" style={[styles.why, { color: palette.soft }]}>
        {t('broken.why')}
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
