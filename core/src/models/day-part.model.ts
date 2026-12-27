/** The parts a day is made of, in the order they happen. Each can be left out. */
export type DayPart = 'breakfast' | 'morning' | 'lunch' | 'afternoon' | 'dinner' | 'evening';

/** When a part of the day starts in a city, in minutes after midnight. */
export interface PartTime {
  readonly earliest: number;
  /** When most people start it: a plan goes away from it only when it has to. */
  readonly usual: number;
  readonly latest: number;
}
