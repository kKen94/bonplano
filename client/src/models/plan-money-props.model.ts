import type { TripPlan } from 'core';
import type { PlanBill } from './plan-bill.model';
import type { Question } from './question.model';

export interface PlanMoneyProps {
  readonly question: Question;
  readonly plan: TripPlan;
  readonly bill: PlanBill;
}
