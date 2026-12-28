import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Action } from '@/components/action';
import { DeadEnd } from '@/components/dead-end';
import { GemInvitation } from '@/components/gem-invitation';
import { InnerPage } from '@/components/inner-page';
import { LanguageLinks } from '@/components/language-links';
import { OtherProposals } from '@/components/other-proposals';
import { PlanView } from '@/components/plan-view';
import { SearchingIn } from '@/components/searching-in';
import { Sources } from '@/components/sources';
import { pageLink } from '@/helpers/page-links.helper';
import { titleOf } from '@/helpers/plan-words.helper';
import { describeQuestion } from '@/helpers/question-words.helper';
import { withSwaps } from '@/helpers/swaps.helper';
import { useOpened } from '@/hooks/use-opened';
import { useSearch } from '@/hooks/use-search';
import { useShownPlan } from '@/hooks/use-shown-plan';
import type { AskedProps } from '@/models/asked-props.model';

/** One of the proposals, from the first stop to the last. */
export function PlanPage({ asked }: AskedProps): ReactElement {
  const { t, i18n } = useTranslation();
  const { done, plans } = useSearch(asked);
  const { number, day, showDay, swap, swaps } = useShownPlan();
  const opened = useOpened();
  const { data, question } = asked;
  const found = plans[number - 1];
  const plan = found && withSwaps(question, data, found, swaps);
  const back = pageLink('/plans', question);

  return (
    <InnerPage
      title={plan === undefined ? t('plans.titleAny') : titleOf(plan, data, t)}
      about={describeQuestion(asked, t, i18n.language)}
      back={back}
      backLabel={t('plan.all')}
      change={null}
    >
      {plan === undefined ? (
        done ? (
          <DeadEnd title={t('plan.gone')}>
            <Action look="main" label={t('plan.all')} href={back} leads="back" />
          </DeadEnd>
        ) : (
          <SearchingIn files={data.files} />
        )
      ) : (
        <>
          <PlanView use={{ question, data, plan, opened, swap }} day={day} onShowDay={showDay} />
          <OtherProposals asked={asked} plans={plans} number={number} />
          <GemInvitation draft={question} />
        </>
      )}
      <Sources attributions={data.attributions} files={data.files} />
      <LanguageLinks />
    </InnerPage>
  );
}
