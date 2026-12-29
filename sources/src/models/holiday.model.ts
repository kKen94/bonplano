/** A day of rest somewhere, as the list of the holidays has it: only what is read here. */
export interface Holiday {
  /** As "2027-03-29". */
  readonly date: string;
  readonly nationalHoliday: boolean;
  /** The parts of the country that have it, as "ES-CT", when it is not for everybody. */
  readonly subdivisionCodes: readonly string[] | null;
  /** "Public" when shops and offices are closed. A school can be closed on other days. */
  readonly holidayTypes: readonly string[];
}
