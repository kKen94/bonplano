import type { Metadata } from 'expo-router/server';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Text } from 'react-native';
import { Action } from '@/components/action';
import { BudgetField } from '@/components/budget-field';
import { GemInvitation } from '@/components/gem-invitation';
import { LanguageLinks } from '@/components/language-links';
import { Notice } from '@/components/notice';
import { Page } from '@/components/page';
import { WhatFields } from '@/components/what-fields';
import { WhenFields } from '@/components/when-fields';
import { PRODUCT_NAME } from '@/constants/product';
import { formatMoney } from '@/helpers/amount.helper';
import { pageLink } from '@/helpers/page-links.helper';
import { usePalette } from '@/hooks/use-palette';
import { useQuestionForm } from '@/hooks/use-question-form';
import { useTabTitle } from '@/hooks/use-tab-title';
import i18next from '@/i18n';
import { styles } from '@/styles/home.styles';

export { BrokenPage as ErrorBoundary } from '@/components/broken-page';

/** What the page says of itself to search engines, and to who receives its address. */
export function generateMetadata(): Metadata {
  return { title: PRODUCT_NAME, description: i18next.t('home.description') };
}

/** The first page: how much somebody wants to spend, and on what. */
export default function HomeScreen(): ReactElement {
  const { t, i18n } = useTranslation();
  const palette = usePalette();
  const form = useQuestionForm();
  const { change, draft, question, trouble } = form;
  const { budget, people } = draft;
  useTabTitle(PRODUCT_NAME);

  return (
    <Page
      title={t('home.title')}
      dock={<Action look="main" label={t('form.find')} href={pageLink('/plans', question ?? draft)} />}
    >
      <BudgetField
        value={budget}
        onChange={value => {
          change({ budget: value });
        }}
      />
      <Text style={[styles.each, { color: palette.soft }]}>
        {t('budget.each', { count: people, amount: formatMoney(Math.floor(budget / people), i18n.language) })}
      </Text>
      <WhenFields form={form} />
      <WhatFields form={form} />
      {trouble === null ? null : (
        <Notice title={t('loading.failed')} text={t('loading.failedWhy')}>
          <Action look="small" label={t('loading.retry')} onPress={trouble.retry} />
        </Notice>
      )}
      <GemInvitation draft={question ?? draft} />
      <LanguageLinks />
    </Page>
  );
}
