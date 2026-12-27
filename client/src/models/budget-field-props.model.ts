export interface BudgetFieldProps {
  /** The budget, always inside the limits. */
  readonly value: number;
  readonly onChange: (budget: number) => void;
}
