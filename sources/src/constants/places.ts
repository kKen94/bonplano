/** Where the one in the middle of its kind is, from 0 to 100: something that nobody has judged is there too. */
export const USUAL_QUALITY = 50;

/** How many places of a kind must say what one spends there, before the others can be guessed from them. */
export const MIN_SPENDS_TO_GUESS = 5;

/** What costs about the same in the cities of a country. The ticket of a museum does not. */
export const FOOD_AND_DRINKS = ['breakfast', 'restaurant', 'pizza', 'street-food', 'bar'] as const;

/** What a page can say of a place. */
export const OPINIONS = ['for', 'neutral', 'against'] as const;

/** What a bar is when nobody says what it is best at: people have a glass and something to eat, before dinner. */
export const USUAL_BAR = 'aperitivo';

/** How long people stay in a place to see when nobody says it, in minutes. */
export const USUAL_VISIT_MINUTES = 60;

/**
 * What takes less than this, in minutes, does not fill half a day: a fountain, a window on a canal. It is not listed,
 * until a plan knows how to pass by one on its way.
 */
export const SHORTEST_VISIT_MINUTES = 30;
