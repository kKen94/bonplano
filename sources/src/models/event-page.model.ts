/** When an event starts, as its page writes it. */
export interface StartTime {
  /** As "2026-12-27". */
  readonly date: string;
  /** In minutes after midnight. */
  readonly from: number;
}

/** What the page of an event says, and the table of the events does not. */
export interface EventPage {
  /** True when nobody can go: it was cancelled or put off, or there is no ticket left. */
  readonly isOff: boolean;
  /** Empty for most of what is on for some days: then only the text says it. */
  readonly starts: readonly StartTime[];
  /** The full price for a grown-up. Zero when it is free, null when nobody writes it. */
  readonly price: number | null;
  /** The same for who only goes in, without a guided tour or a workshop: what an exhibition costs. */
  readonly entry: number | null;
  /** True when the ticket of the museum has to be paid too, and the page does not say how much it is. */
  readonly isTicketApart: boolean;
  /** True when the page says that there is a ticket, even if it does not say how much it is. */
  readonly isPaid: boolean;
  readonly venue: string | null;
  /** The labels of the page, and the programme it is part of. */
  readonly labels: readonly string[];
  readonly series: readonly string[];
  readonly text: string;
}

/** A price that everybody pays, as a line of a page writes it. */
export interface WrittenPrice {
  readonly amount: number;
  /** False when it is for a guided tour or a workshop. */
  readonly isEntry: boolean;
  readonly isTicketApart: boolean;
}
