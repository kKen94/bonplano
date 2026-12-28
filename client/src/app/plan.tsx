import type { Metadata } from 'expo-router/server';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { AskingNote } from '@/components/asking-note';
import { InnerPage } from '@/components/inner-page';
import { LanguageLinks } from '@/components/language-links';
import { PlanPage } from '@/components/plan-page';
import { PRODUCT_NAME } from '@/constants/product';
import { pageLink } from '@/helpers/page-links.helper';
import { useAsked } from '@/hooks/use-asked';
import { useDraft } from '@/hooks/use-draft';
import i18next from '@/i18n';

export { BrokenPage as ErrorBoundary } from '@/components/broken-page';

/** What the page says of itself to who receives its address: which plan it is, only the page itself knows. */
export function generateMetadata(): Metadata {
  return { title: `${i18next.t('plan.page')} · ${PRODUCT_NAME}`, description: i18next.t('home.description') };
}

/** One of the proposals, that its address can find again. */
export default function PlanScreen(): ReactElement {
  const { t } = useTranslation();
  const asking = useAsked();
  const [draft] = useDraft();

  if (asking.status === 'ready') {
    return <PlanPage asked={asking.value} />;
  }

  return (
    <InnerPage
      title={t('plan.page')}
      about={t('plans.waiting')}
      back={pageLink('/plans', draft)}
      backLabel={t('plan.all')}
      change={null}
    >
      <AskingNote asking={asking} />
      <LanguageLinks />
    </InnerPage>
  );
}
