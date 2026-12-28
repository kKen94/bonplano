/** What came of asking once. */
export type Attempt<T> = { readonly answer: T } | { readonly problem: string; readonly isWorthAgain: boolean };
