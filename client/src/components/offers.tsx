import type { ReactElement } from 'react';
import { BiggerBudget } from '@/components/bigger-budget';
import { EarlierDinner } from '@/components/earlier-dinner';
import { Luxury } from '@/components/luxury';
import { MoneyLeft } from '@/components/money-left';
import type { OffersProps } from '@/models/found-props.model';

/** What would be worth changing in a question, once all its proposals are there. */
export function Offers({ asked, search, best }: OffersProps): ReactElement {
  const { bigger, earlier } = search;

  return (
    <>
      {earlier === null ? null : <EarlierDinner asked={asked} earlier={earlier} />}
      {bigger === null ? null : <BiggerBudget asked={asked} bigger={bigger} />}
      {asked.question.luxury ? <Luxury asked={asked} best={best} /> : <MoneyLeft asked={asked} best={best} />}
    </>
  );
}
