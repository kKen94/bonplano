import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Action } from '@/components/action';
import { Announcement } from '@/components/announcement';
import { DeadEnd } from '@/components/dead-end';
import { LaterNotice } from '@/components/later-notice';
import { NothingFound } from '@/components/nothing-found';
import { Notice } from '@/components/notice';
import { Offers } from '@/components/offers';
import { PlanCard } from '@/components/plan-card';
import { SearchingIn } from '@/components/searching-in';
import { Sources } from '@/components/sources';
import { WaitingCard } from '@/components/waiting-card';
import { LONG_DAY } from '@/constants/date-formats';
import { formatDay } from '@/helpers/calendar.helper';
import { pageLink } from '@/helpers/page-links.helper';
import { planKey } from '@/helpers/plan-key.helper';
import { lacksBeds } from '@/helpers/request.helper';
import { useLateness } from '@/hooks/use-lateness';
import { useSearch } from '@/hooks/use-search';
import type { AskedProps } from '@/models/asked-props.model';

/** The proposals for a question: the first one as soon as it is there, and the others as they come. */
export function Proposals({ asked }: AskedProps): ReactElement {
  const { t, i18n } = useTranslation();
  const search = useSearch(asked);
  const { askAgainFrom, over } = useLateness(asked);
  const { data, question } = asked;
  const { done, plans } = search;
  const [best] = plans;

  if (over) {
    const date = formatDay(question.date, i18n.language, LONG_DAY);

    return (
      <DeadEnd title={t('plans.over')} text={t('plans.overWhy', { date })}>
        <Action look="main" label={t('plans.overAction')} href={pageLink('/', question)} leads="back" />
      </DeadEnd>
    );
  }

  if (best === undefined) {
    return done ? <NothingFound asked={asked} search={search} /> : <SearchingIn files={data.files} />;
  }

  return (
    <>
      {askAgainFrom === null || question.since === null ? null : (
        <LaterNotice since={question.since} now={askAgainFrom} />
      )}
      {lacksBeds(question, data.files) ? (
        <Notice title={t('plans.noBed')} text={t('plans.noBedWhy', { city: data.files.city.name })} />
      ) : null}
      {question.length === 'evening' && best.days.some(({ missing }) => missing.length > 0) ? (
        <Notice title={t('plans.noNightOut')} text={t('plans.noNightOutWhy', { city: data.files.city.name })} />
      ) : null}
      {plans.map((plan, index) => (
        <PlanCard
          key={planKey(plan)}
          plan={plan}
          data={data}
          href={pageLink('/plan', question, { n: String(index + 1) })}
          best={done && index === 0 && plans.length > 1}
        />
      ))}
      {done ? <Offers asked={asked} search={search} best={best} /> : <WaitingCard />}
      <Announcement text={done ? t('plans.found', { count: plans.length }) : ''} />
      <Sources attributions={data.attributions} files={data.files} />
    </>
  );
}
