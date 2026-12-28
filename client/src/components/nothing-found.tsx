import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Action } from '@/components/action';
import { DeadEnd } from '@/components/dead-end';
import { formatMoney } from '@/helpers/amount.helper';
import { pageLink } from '@/helpers/page-links.helper';
import type { FoundProps } from '@/models/found-props.model';

/** What to say when there is no proposal at all: how much it would take, or what stands in the way. */
export function NothingFound({ asked, search }: FoundProps): ReactElement {
  const { t, i18n } = useTranslation();
  const { question } = asked;
  const { budget, events, bars, dinnerKinds, length, nights, people, sections, visits } = question;
  const change = <Action look="second" label={t('plans.noneChange')} href={pageLink('/', question)} leads="back" />;

  if (search.least === null) {
    const hasTastes = [events, bars, dinnerKinds, visits].some(({ length: picked }) => picked > 0);
    const without = { ...question, bars: [], dinnerAt: null, dinnerKinds: [], events: [], visits: [] };

    return (
      <DeadEnd title={t('plans.none')} text={t('plans.noneWhy')}>
        {hasTastes ? <Action look="main" label={t('plans.noneAction')} href={pageLink('/plans', without)} /> : null}
        {change}
      </DeadEnd>
    );
  }

  const least = Math.ceil(search.least);
  const others = sections.filter(section => section !== 'sleep');

  return (
    <DeadEnd
      title={t('plans.tooLittle', { budget: formatMoney(budget, i18n.language) })}
      text={t('plans.tooLittleWhy', { count: people, least: formatMoney(least, i18n.language) })}
    >
      <Action
        look="main"
        label={t('plans.goUp', { budget: formatMoney(least, i18n.language) })}
        href={pageLink('/plans', { ...question, budget: least })}
      />
      {length === 'trip' && search.nights > 0 && search.nights < nights ? (
        <Action
          look="second"
          label={t('plans.stayNights', { count: search.nights })}
          href={pageLink('/plans', { ...question, nights: search.nights })}
        />
      ) : null}
      {length === 'evening' && sections.includes('sleep') && others.length > 0 ? (
        <Action
          look="second"
          label={t('plans.sleepAtHome')}
          href={pageLink('/plans', { ...question, sections: others })}
        />
      ) : null}
      {change}
    </DeadEnd>
  );
}
