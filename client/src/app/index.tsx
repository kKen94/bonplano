import type { Metadata } from 'expo-router/server';
import { type ReactElement, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text } from 'react-native';
import { BudgetField } from '@/components/budget-field';
import { LanguageLinks } from '@/components/language-links';
import { Page } from '@/components/page';
import { FIRST_BUDGET } from '@/constants/budget';
import { PRODUCT_NAME } from '@/constants/product';
import { usePalette } from '@/hooks/use-palette';
import i18next from '@/i18n';
import { FONTS } from '@/theme/fonts';

/** What the page says of itself to search engines, and to who receives its address. */
export function generateMetadata(): Metadata {
  return { title: PRODUCT_NAME, description: i18next.t('home.description') };
}

/** The first page: how much do you want to spend. */
export default function HomeScreen(): ReactElement {
  const { t } = useTranslation();
  const palette = usePalette();
  const [budget, setBudget] = useState(FIRST_BUDGET);

  return (
    <Page title={t('home.title')}>
      <BudgetField value={budget} onChange={setBudget} />
      <Text style={[styles.text, { color: palette.ink }]}>{t('home.everything')}</Text>
      <Text style={[styles.text, { color: palette.soft }]}>{t('home.soon')}</Text>
      <LanguageLinks />
    </Page>
  );
}

const styles = StyleSheet.create({
  text: { fontFamily: FONTS.text, fontSize: 17, lineHeight: 25 },
});
