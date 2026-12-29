import type { Purpose } from 'core';

/**
 * The server of the map that the program asks. This one is open to any project, and the main one only to who works on the
 * map.
 *
 * @see https://wiki.openstreetmap.org/wiki/Overpass_API#Public_Overpass_API_instances
 */
export const MAP_SERVER = 'https://overpass.private.coffee/api/interpreter';

/**
 * What the question about a city declares that it needs, in seconds and in bytes. A server lets a question in only when
 * that fits in half of what it has left, so when it is busy the ones that need little come first. For Bologna it takes
 * from 10 to 16 seconds; a city several times larger may need more.
 *
 * @see https://dev.overpass-api.de/overpass-doc/en/preface/commons.html
 */
export const CITY_NEEDS = '[timeout:60][maxsize:67108864]';

/** The same, for a question about a whole country: Italy takes a minute. */
export const COUNTRY_NEEDS = '[timeout:170][maxsize:67108864]';

/**
 * Asks for the borders of the countries, with their codes. Whatever has a code counts, whether or not it is a state: who
 * looks for Hong Kong or for Réunion does not think of China or of France.
 */
export const COUNTRIES_QUERY = `[out:csv(::type,::id,"ISO3166-1",::count;false)]${COUNTRY_NEEDS};area["ISO3166-1"];out;out count;`;

/** The list of the cities and the towns of the world, beside the folders of the ones that are ready. */
export const WORLD_FILE = 'world.json';

/** The languages of the app: the cities of the world are looked for by the name they have in each. */
export const NAME_LANGUAGES = ['en', 'it'] as const;

/** What the licence of each source asks to write beside its data. */
export const MAP_ATTRIBUTION = {
  by: 'OpenStreetMap contributors',
  url: 'https://www.openstreetmap.org/copyright',
  licence: 'ODbL-1.0',
} as const;

/**
 * What a hidden gem can be, by the tags of the map: where people eat and drink, the shops that sell something to eat, and
 * what there is to see.
 */
export const GEM_TAGS = {
  amenity:
    'arts_centre|bar|biergarten|cafe|fast_food|food_court|ice_cream|library|marketplace|place_of_worship|pub|restaurant',
  shop: 'bakery|cheese|chocolate|coffee|confectionery|deli|pasta|pastry|wine',
  // Not the fountains and the statues: they do not fill half a day (SHORTEST_VISIT_MINUTES).
  tourism: 'attraction|gallery|museum|viewpoint',
  leisure: 'garden|park',
  // A tomb, a stone with a name and a small shrine are there too, by the hundred.
  historic: 'archaeological_site|building|castle|city_gate|citywalls|fort|manor|monastery|monument|palace|ruins|tower',
} as const;

/** How the map marks a place that is one of many with the same sign: none of them is proposed. */
export const CHAIN_TAGS = ['brand', 'brand:wikidata'] as const;

/** What the map calls a place where people eat or drink, beside the shops. */
export const EATERY = /^(bar|biergarten|cafe|fast_food|food_court|ice_cream|marketplace|pub|restaurant)$/;

/** Two places with the same name are one when they are this near. */
export const SAME_PLACE_KM = 0.05;

/** The street of a place that has no address is the one of the nearest that has it, if it is this near. */
export const SAME_STREET_KM = 0.15;

/**
 * What the map calls what people look for by kind, in our words. The first one that fits is the one: a museum in a
 * castle is a museum. What is not here has no kind, and is proposed only to who likes everything.
 */
export const CATEGORIES_ON_MAP: Readonly<
  Partial<Record<Purpose, readonly { readonly tag: string; readonly is: RegExp; readonly category: string }[]>>
> = {
  bar: [{ tag: 'amenity', is: /^(?:pub|biergarten)$/, category: 'beer' }],
  visit: [
    { tag: 'tourism', is: /^(?:museum|gallery)$/, category: 'museum' },
    { tag: 'tourism', is: /^viewpoint$/, category: 'view' },
    { tag: 'leisure', is: /^(?:park|garden)$/, category: 'park' },
    { tag: 'amenity', is: /^place_of_worship$/, category: 'church' },
    { tag: 'historic', is: /./, category: 'history' },
  ],
};

/** What the map calls the elements that a place can be, by the first letter of our ids. */
export const MAP_ELEMENTS = { n: 'node', w: 'way', r: 'relation' } as const;

/** How the map marks what is not there any more. */
export const GONE = /^(?:disused|abandoned|demolished|razed|was|closed)(?::|$)/;

/** The map says in two ways that a place cooks what people have always cooked there. */
export const LOCAL_CUISINE = { is: 'regional', also: 'local' } as const;

/** The kilometres of a degree along a meridian. */
export const KM_PER_DEGREE = 111.2;
