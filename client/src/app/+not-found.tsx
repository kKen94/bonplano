import { Link } from 'expo-router';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Page } from '@/components/page';
import { TabTitle } from '@/components/tab-title';
import { usePalette } from '@/hooks/use-palette';
import { styles } from '@/styles/not-found.styles';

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
