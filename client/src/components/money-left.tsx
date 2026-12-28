import { leftover } from 'core';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Action } from '@/components/action';
import { Notice } from '@/components/notice';
import { formatMoney } from '@/helpers/amount.helper';
import { pageLink } from '@/helpers/page-links.helper';
import { billOf } from '@/helpers/plan-bill.helper';
import type { MoneyLeftProps } from '@/models/found-props.model';

/** What to do with the money that the best proposal leaves: what the app says depends on how much it is. */
export function MoneyLeft({ asked: { question }, best }: MoneyLeftProps): ReactElement | null {
  const { t, i18n } = useTranslation();
  const { total } = billOf(best);
  const money = {
    left: formatMoney(question.budget - total, i18n.language),
    total: formatMoney(total, i18n.language),
  };
  const withLuxury = pageLink('/plans', { ...question, luxury: true });

  switch (leftover(question.budget, total)) {
    case 'none':
      return null;
    case 'little':
      return <Notice title={t('offer.left', money)} text={t('offer.littleWhy')} />;
    case 'some':
      return (
        <Notice title={t('offer.left', money)} text={t('offer.someWhy', money)}>
          <Action look="small" label={t('offer.someAction')} href={withLuxury} />
        </Notice>
      );
    case 'much':
      return (
        <Notice title={t('offer.much', money)} text={t('offer.muchWhy')}>
          <Action look="small" label={t('offer.muchAction')} href={withLuxury} />
        </Notice>
      );
  }
}
