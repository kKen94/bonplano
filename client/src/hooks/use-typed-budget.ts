import { MAX_BUDGET, clampBudget, cleanBudget, readBudget, stepBudget } from 'core';
import { useState } from 'react';
import type { TypedBudget, Typing } from '@/models/typed-budget.model';

/**
 * Follows a budget while somebody types it, or moves it with the buttons.
 *
 * @param value the budget, always inside the limits.
 * @param onChange receives every new budget, inside the limits too.
 * @returns what is being typed, and what to call when something happens to the field or to a button.
 */
export function useTypedBudget(value: number, onChange: (budget: number) => void): TypedBudget {
  const [typing, setTyping] = useState<Typing | null>(null);
  const [stepped, setStepped] = useState(false);

  return {
    typed: typing?.text ?? null,
    stepped,
    // The field empties itself for the new amount. Selecting the old one takes a moment, and who types fast loses digits.
    start: () => {
      setTyping({ text: '', before: value });
      setStepped(false);
    },
    type: text => {
      const amount = readBudget(text);
      const before = typing?.before ?? value;

      // Commas and dots stay in the field: without them the cents of "200,50" would join the euros.
      setTyping({ text: amount !== null && amount > MAX_BUDGET ? String(MAX_BUDGET) : cleanBudget(text), before });
      setStepped(false);
      onChange(amount === null ? before : clampBudget(amount));
    },
    step: direction => {
      const next = stepBudget(value, direction);

      // On a phone the keyboard can stay open while a button is tapped: what is being typed follows.
      setTyping(typing === null ? null : { text: String(next), before: next });
      setStepped(true);
      onChange(next);
    },
    stop: () => {
      setTyping(null);
    },
  };
}
