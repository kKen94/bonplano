import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Action } from '@/components/action';
import { Notice } from '@/components/notice';
import { formatMoney } from '@/helpers/amount.helper';
import { pageLink } from '@/helpers/page-links.helper';
import { titleOf } from '@/helpers/plan-words.helper';
import type { BiggerBudgetProps } from '@/models/found-props.model';

/** What a little more money would give, when it would do much better. */
export function BiggerBudget({ asked, bigger }: BiggerBudgetProps): ReactElement {
  const { t, i18n } = useTranslation();
  const budget = formatMoney(bigger.budget, i18n.language);

  return (
    <Notice title={t('offer.bigger', { budget })} text={titleOf(bigger.plan, asked.data, t)}>
      <Action
        look="small"
        label={t('plans.goUp', { budget })}
        href={pageLink('/plans', { ...asked.question, budget: bigger.budget })}
      />
    </Notice>
  );
}
