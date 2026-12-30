import type { PlaceUse, StayKind } from 'core';

/** The file that says how the base is judged, beside the folders of the cities. */
export const REPORT_CARD_FILE = 'report-card.json';

/** How many evenings the app shows at a time: a city passes when they are all there. */
export const EVENINGS_SHOWN = 5;

/** What the map calls a place where one could go after dinner too: today the app proposes only bars. */
export const ALSO_AFTER_DINNER = /^(?:cafe|cinema|nightclub|theatre)$/;

/** What kind of bed each is, in the words of the app. */
export const BED_KINDS: Readonly<Record<string, StayKind>> = {
  apartment: 'home',
  guest_house: 'guesthouse',
  hostel: 'guesthouse',
  hotel: 'hotel',
  motel: 'hotel',
};

/** Nobody has judged the places of the base yet, neither for good nor for bad. */
export const NO_REASONS: PlaceUse['reasons'] = {
  certainty: 'low',
  recommendedBy: [],
  criticisedBy: [],
  gemReports: 0,
  prices: [],
  knownToVisitorsFrom: [],
};
