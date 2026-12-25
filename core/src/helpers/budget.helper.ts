import { BUDGET_STEPS, LARGEST_BUDGET_STEP, MAX_BUDGET, MIN_BUDGET } from '../constants.ts';
import type { StepDirection } from '../models/step-direction.model.ts';

/** A comma or a dot followed by one or two digits at the end are cents: "1.200,50", but not "1.200". */
const CENTS = /[.,]\d{1,2}$/;

/**
 * Brings an amount inside the limits.
 *
 * @param amount any amount, whole or not.
 * @returns a whole amount between MIN_BUDGET and MAX_BUDGET.
 */
export function clampBudget(amount: number): number {
  return Math.min(MAX_BUDGET, Math.max(MIN_BUDGET, Math.round(amount)));
}

/**
 * Keeps, of a text, only what an amount is written with.
 *
 * @param text what somebody typed or pasted.
 * @returns its digits, commas and dots: "€ 1.200,50" is "1.200,50".
 */
export function cleanBudget(text: string): string {
  return text.replace(/[^\d.,]/g, '');
}

/**
 * Reads what somebody typed or pasted as a budget: "1.200 €" is 1200, and so is "1.200,50", without its cents.
 *
 * @param text the text as it is in the field.
 * @returns the amount, or null when the text has no digits. It can be outside the limits: whoever is typing "150" goes
 *   through "1".
 */
export function readBudget(text: string): number | null {
  const digits = cleanBudget(text).replace(CENTS, '').replace(/\D/g, '');

  return digits === '' ? null : Number(digits);
}

/**
 * Moves the budget by one tap.
 *
 * @param budget the budget before the tap.
 * @param direction which button was tapped.
 * @returns the new budget, inside the limits.
 */
export function stepBudget(budget: number, direction: StepDirection): number {
  if (direction === 'more') {
    return clampBudget(budget + stepAt(budget));
  }

  // Going down from 500 takes the small step of the amounts below it: 490, not 450.
  return clampBudget(budget - stepAt(budget - 1));
}

function stepAt(amount: number): number {
  return BUDGET_STEPS.find(({ below }) => amount < below)?.step ?? LARGEST_BUDGET_STEP;
}
