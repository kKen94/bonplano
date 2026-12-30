import { IMBALANCE_WEIGHTS, UNSPENT_WEIGHTS, WORTH_SPENDING } from '../constants.ts';
import type { EveningOffer } from '../models/evening-offer.model.ts';
import type { EveningTerms } from '../models/evening-problem.model.ts';
import type { EveningRequest } from '../models/evening-request.model.ts';
import { toCents } from './money.helper.ts';

/** What an evening has to respect: the budget, the time and how much the money that is left weighs. */
export function termsOf(
  { rideFare }: EveningOffer,
  { budget, people, spendMore, start }: EveningRequest,
): EveningTerms {
  return {
    people,
    start,
    budget: toCents(budget),
    rideFare,
    worthSpending: spendMore ? WORTH_SPENDING.more : WORTH_SPENDING.usually,
    unspentWeight: spendMore ? UNSPENT_WEIGHTS.eveningToSpendMore : UNSPENT_WEIGHTS.evening,
    imbalanceWeight: spendMore ? IMBALANCE_WEIGHTS.eveningToSpendMore : IMBALANCE_WEIGHTS.usually,
  };
}
