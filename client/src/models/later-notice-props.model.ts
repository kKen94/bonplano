export interface LaterNoticeProps {
  /** The soonest that the plans on the page start, in minutes after midnight. */
  readonly since: number;
  /** The soonest that they would start if somebody asked now. */
  readonly now: number;
}
