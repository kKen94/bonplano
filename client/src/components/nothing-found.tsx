import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Action } from '@/components/action';
import { DeadEnd } from '@/components/dead-end';
import { formatMoney } from '@/helpers/amount.helper';
import { pageLink } from '@/helpers/page-links.helper';
import { lacksBeds } from '@/helpers/request.helper';
import { withoutTastes } from '@/helpers/tastes.helper';
import type { FoundProps } from '@/models/found-props.model';

/** What to say when there is no proposal at all: how much it would take, or what stands in the way. */
export function NothingFound({ asked, search }: FoundProps): ReactElement {
  const { t, i18n } = useTranslation();
  const { data, question } = asked;
  const { budget, length, nights, people, sections, stayKinds } = question;
  const others = sections.filter(section => section !== 'sleep');
  const noBeds = lacksBeds(question, data.files);
  const change = <Action look="second" label={t('plans.noneChange')} href={pageLink('/', question)} leads="back" />;

  const room = search.room ? (
    <Action
      look="second"
      label={t('plans.sleepInRoom')}
      href={pageLink('/plans', { ...question, stayKinds: [...stayKinds, 'room'] })}
    />
  ) : null;

  if (noBeds && others.length === 0) {
    return (
      <DeadEnd title={t('plans.noBeds')} text={t('plans.noBedsWhy', { city: data.files.city.name })}>
        <Action
          look="main"
          label={t('plans.noBedsAction')}
          href={pageLink('/plans', { ...question, sections: ['eat', 'fun'] })}
        />
        {change}
      </DeadEnd>
    );
  }

  if (search.least === null) {
    const without = withoutTastes(question, data.files);

    return (
      <DeadEnd title={t('plans.none')} text={t(without === null ? 'plans.noneAtAll' : 'plans.noneWhy')}>
        {without === null ? null : (
          <Action look="main" label={t('plans.noneAction')} href={pageLink('/plans', without)} />
        )}
        {room}
        {change}
      </DeadEnd>
    );
  }

  const least = Math.ceil(search.least);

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
      {room}
      {length === 'evening' && sections.includes('sleep') && !noBeds && others.length > 0 ? (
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
