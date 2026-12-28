import type { Report } from 'core';

/** Something that somebody reported from this phone. */
export interface KeptReport {
  readonly report: Report;
  /** Still only on this phone, received, or sent back because something in it made no sense. */
  readonly step: 'waiting' | 'received' | 'refused';
  /** The day it was made, as "2026-12-28". */
  readonly day: string;
  /** What it is about, as it was shown then: the name of a place, or of a city. */
  readonly name: string;
}
