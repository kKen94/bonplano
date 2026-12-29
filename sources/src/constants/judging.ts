import type { Purpose } from 'core';

/**
 * The settings that say which account of Cloudflare asks the AI, and with which key: a token that can do nothing else.
 *
 * @see https://developers.cloudflare.com/workers-ai/get-started/rest-api/
 */
export const AI_SETTINGS = { account: 'AI_ACCOUNT', key: 'AI_KEY' } as const;

/** Where the AI is asked. */
export const AI_SERVER = 'https://api.cloudflare.com/client/v4/accounts';

/**
 * The two that are asked, and how many neurons a million tokens of the question costs: the answer costs nothing. The small
 * one is asked first, and the large one, which is right more often, only about what the small one did not surely exclude.
 *
 * @see https://developers.cloudflare.com/workers-ai/platform/pricing/
 */
export const AI_MODELS = {
  small: { name: 'clef-flash', neurons: 3455 },
  large: { name: 'clef-2', neurons: 21_818 },
} as const;

/**
 * How much is asked: every day 10,000 neurons are free, and from there on they are paid for, or refused to who does not
 * pay. A question about one place takes 25 at most. Of what a guide says of a place three pages are read: in Bologna 96
 * recommendations in 100 were in the first three.
 */
export const AI_LIMITS = { neuronsPerDay: 9000, lanes: 6, isOver: /neurons|allocation/i, pages: 3 } as const;

/** How sure an answer has to be: to ask the large one too, to believe an opinion, and to believe an amount. */
export const SURE = { enoughToAsk: 0.3, enough: 0.7, amount: 0.5 } as const;

/** What is asked of each place that a page names. */
export const QUESTIONS = {
  stance: {
    type: 'choice',
    instructions:
      'The state holds a part of a web page and, in `place`, the name of a restaurant, a bar, a shop or another place of the city in `city`, or of its surroundings, that the page names. What does the writer of the page say about going there? Judge only what is said of that place, not of the others on the page. On some pages the description of a place comes before its name, on others after it.',
    criteria: {
      recommends:
        'It is worth going there: a review that praises it, or an entry of its own in a list of places that are chosen because they are good',
      advises_against: 'It is not worth it, or it got worse',
      news: 'Only news: it has just opened, closes or moves, also in a list of new openings; a festival, a dinner or a menu for one date or a holiday; a prize; a chef who comes or goes',
      in_passing:
        "Only named, for an address, a direction, a comparison or somebody's career, with nothing on whether it is worth going there",
      something_else:
        'The name is about something else: a place in another town, a street, a square, a product, a person, an event',
    },
  },
  whose: {
    type: 'choice',
    instructions: 'Whose opinion of the place in `place` does the text give?',
    criteria: {
      writer: "The writer's, or the publication's",
      other_guide: 'Of another guide, prize or newspaper that the text names',
      customers: 'Of customers: stars, or a summary of reviews',
      place_itself: 'Of the place itself, of its owner, or of whoever paid for the page',
      nobody: 'It gives no opinion of it',
    },
  },
  use: {
    type: 'choice',
    instructions:
      'What is the place in `place` for, going by what the text says of it? When it is for more than one thing, choose the one that the text says most about.',
    criteria: {
      meal: 'A lunch or a dinner at a table: a restaurant, a trattoria, an osteria, a farm that cooks',
      pizza: 'A pizza at a table',
      street_food:
        'Something to eat standing or to take away: a sandwich, a piadina, tigelle, fried food, pizza by the slice',
      drinks: 'A glass of wine, a beer, a cocktail, an aperitivo',
      breakfast: 'A breakfast, a coffee, pastries',
      sweets: 'An ice cream, chocolate, a cake',
      shop: 'Something to buy and take home: a grocery, a market, a wine shop, a bakery',
      seeing: 'Something to see or to do: a museum, a church, a park, a concert, a beach',
      unknown: 'The text does not say',
    },
  },
} as const;

/** How an amount is written, and what can be between the two of "25-30 €" and of "tra i 25 e i 30 euro". */
export const AMOUNT = {
  number: String.raw`(?<![\d.,])(?:\d{1,3}(?:[.,\s]\d{3})+|\d+(?:[.,]\d{1,2})?)(?![.,]?\d)`,
  thousands: /^\d{1,3}(?:[.,\s]\d{3})+$/,
  between: String.raw`\s*[-–—/~〜]\s*|(?:\s+\p{Letter}{1,3}){1,2}\s+`,
  /** How many it takes to hear every form of a name: in Polish it is 1 złoty, 2 złote and 5 złotych. */
  counts: [1, 2, 5, 1.5],
  /** The two ends of a bill are near: in "2 per 30 euro" the first one is how many people eat. */
  widest: 2,
} as const;

/**
 * What is asked about the amounts that a page writes near the name of a place. The small model alone is enough: of the 18
 * amounts that it gave on Bologna 17 were within a quarter of the ones noted by hand, and the large one was right less.
 */
export const SPEND_QUESTION = {
  instructions:
    'The state holds a part of a web page that names the place in `place`. Which amount does the text give as what one person spends there in all: the usual bill, a whole meal or a set menu? When it gives two, as in "from 25 to 30", choose the lower one.',
  none: {
    single_things: 'None of them: they are the prices of single dishes, drinks or other things of that place',
    something_else: 'None of them: they are about another place, or they are not prices',
  },
} as const;

/** What people go to a place for, when there is a bill at the end. */
export const USES_WITH_A_BILL: readonly string[] = ['meal', 'pizza', 'street_food', 'drinks', 'breakfast'];

/** What the app proposes a place for, by what a page says that it is for. An ice cream and a shop are not in a plan. */
export const USE_SAID: Readonly<Partial<Record<keyof (typeof QUESTIONS)['use']['criteria'], Purpose>>> = {
  meal: 'restaurant',
  pizza: 'pizza',
  street_food: 'street-food',
  drinks: 'bar',
  breakfast: 'breakfast',
  seeing: 'visit',
};

/** The same by what the map calls a place, when the page does not say it. The first one that fits is the one. */
export const USE_ON_MAP: readonly { readonly tag: string; readonly is: RegExp; readonly use: Purpose }[] = [
  { tag: 'amenity', is: /^(?:restaurant|food_court)$/, use: 'restaurant' },
  { tag: 'amenity', is: /^fast_food$/, use: 'street-food' },
  { tag: 'amenity', is: /^(?:bar|pub|biergarten)$/, use: 'bar' },
  { tag: 'amenity', is: /^cafe$/, use: 'breakfast' },
  { tag: 'shop', is: /^pastry$/, use: 'breakfast' },
  { tag: 'amenity', is: /^(?:arts_centre|library|place_of_worship)$/, use: 'visit' },
  { tag: 'tourism', is: /./, use: 'visit' },
  { tag: 'leisure', is: /./, use: 'visit' },
  { tag: 'historic', is: /./, use: 'visit' },
];
