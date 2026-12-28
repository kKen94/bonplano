import { leftover } from 'core';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Action } from '@/components/action';
import { Notice } from '@/components/notice';
import { formatMoney } from '@/helpers/amount.helper';
import { pageLink } from '@/helpers/page-links.helper';
import { billOf } from '@/helpers/plan-bill.helper';
import type { MoneyLeftProps } from '@/models/found-props.model';

/** Says that these proposals are luxury, and what they leave anyway: the level can stop before the money does. */
export function Luxury({ asked: { question }, best }: MoneyLeftProps): ReactElement {
  const { t, i18n } = useTranslation();
  const { total } = billOf(best);
  const isUsed = leftover(question.budget, total) === 'none';
  const left = formatMoney(question.budget - total, i18n.language);

  return (
    <Notice title={t('offer.luxury')} text={isUsed ? t('offer.luxuryWhy') : t('offer.luxuryWhyLeft', { left })}>
      <Action look="small" label={t('offer.luxuryAction')} href={pageLink('/plans', { ...question, luxury: false })} />
    </Notice>
  );
}
