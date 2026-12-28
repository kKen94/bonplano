import type { Metadata } from 'expo-router/server';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { AskingNote } from '@/components/asking-note';
import { InnerPage } from '@/components/inner-page';
import { LanguageLinks } from '@/components/language-links';
import { Proposals } from '@/components/proposals';
import { PRODUCT_NAME } from '@/constants/product';
import { formatMoney } from '@/helpers/amount.helper';
import { pageLink } from '@/helpers/page-links.helper';
import { describeQuestion } from '@/helpers/question-words.helper';
import { useAskedNow } from '@/hooks/use-asked-now';
import { useDraft } from '@/hooks/use-draft';
import { useHydrated } from '@/hooks/use-hydrated';
import i18next from '@/i18n';

export { BrokenPage as ErrorBoundary } from '@/components/broken-page';

/** What the page says of itself to who receives its address: whose question it is, only the page itself knows. */
export function generateMetadata(): Metadata {
  return { title: `${i18next.t('plans.titleAny')} · ${PRODUCT_NAME}`, description: i18next.t('home.description') };
}

/** The proposals for the question that the address asks. */
export default function PlansScreen(): ReactElement {
  const { t, i18n } = useTranslation();
  const asking = useAskedNow();
  const [draft] = useDraft();
  const hydrated = useHydrated();
  const change = pageLink('/', draft);

  return (
    <InnerPage
      title={hydrated ? t('plans.title', { budget: formatMoney(draft.budget, i18n.language) }) : t('plans.titleAny')}
      about={asking.status === 'ready' ? describeQuestion(asking.value, t, i18n.language) : t('plans.waiting')}
      back={change}
      backLabel={t('plans.back')}
      change={change}
    >
      {asking.status === 'ready' ? <Proposals asked={asking.value} /> : <AskingNote asking={asking} />}
      <LanguageLinks />
    </InnerPage>
  );
}
