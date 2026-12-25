import { Link } from 'expo-router';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';
import { Page } from '@/components/page';
import { TabTitle } from '@/components/tab-title';
import { usePalette } from '@/hooks/use-palette';
import { FONTS } from '@/theme/fonts';

/** The page of an address that has none. Without this file it would be Expo's own, in English only. */
export default function NotFoundScreen(): ReactElement {
  const { t } = useTranslation();
  const palette = usePalette();

  return (
    <>
      <TabTitle>{t('notFound.title')}</TabTitle>
      <Page title={t('notFound.title')}>
        <Link href="/" style={[styles.back, { color: palette.link }]}>
          {t('notFound.back')}
        </Link>
      </Page>
    </>
  );
}

const styles = StyleSheet.create({
  // 44 points high: a finger does not miss it.
  back: { fontFamily: FONTS.text, fontSize: 17, lineHeight: 44, textDecorationLine: 'underline' },
});
