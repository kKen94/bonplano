/**
 * Where Overture Maps publishes the places that companies and public offices share: every month, and for two months.
 *
 * @see https://docs.overturemaps.org/guides/places/
 */
export const OVERTURE = {
  bucket: 'https://overturemaps-us-west-2.s3.us-west-2.amazonaws.com/',
  /** It holds a folder for each release, with the day in its name. */
  releases: 'release/',
  release: /(\d{4}-\d\d-\d\d)/,
  places: 'theme=places/type=place/',
  /** The columns of its table that are read. */
  columns: [
    'id',
    'names',
    'basic_category',
    'taxonomy',
    'confidence',
    'operating_status',
    'websites',
    'addresses',
    'brand',
    'bbox',
  ],
  /** How the id of a place that only it has begins with us: on the map they begin with n, w or r. */
  letter: 'o',
  /** What it says of a place that is not there any more. */
  closed: 'permanently_closed',
} as const;

/** What the licences of its places ask to write beside them: they come from about ten companies, each with its own. */
export const OVERTURE_ATTRIBUTION = {
  by: 'Overture Maps Foundation, with data from Foursquare Labs, Inc. (transformed), Meta, Microsoft and others',
  url: 'https://docs.overturemaps.org/attribution/',
  licence: 'CDLA-Permissive-2.0 AND Apache-2.0 AND CC0-1.0',
} as const;

/** How many parts of its files are asked for ahead of the one that is being read. Each has about twelve thousand rows. */
export const OVERTURE_AHEAD = 12;

/**
 * How sure Overture has to be of a place that the map does not have. In five cities where many people draw the map, it
 * had three in four of the places that Overture is this sure of, and one in five of the others.
 */
export const SURE_ALONE = 0.99;

/**
 * What the kinds of places of Overture are for the map, which is what the program knows. The first one that fits is the
 * one, by the narrow kind and then by the broad one. Only where people eat, drink and sleep: of what there is to see the
 * map knows more.
 *
 * @see https://docs.overturemaps.org/guides/places/taxonomy/
 */
export const OVERTURE_KINDS: readonly {
  readonly is: RegExp;
  /** None when it is something else, whatever its broad kind is. */
  readonly tags?: Readonly<Record<string, string>>;
}[] = [
  { is: /^(?:hookah_bar|cigar_bar|cafeteria|internet_cafe|coffee_roastery)$/ },
  { is: /^pizza_restaurant$/, tags: { amenity: 'restaurant', cuisine: 'pizza' } },
  {
    is: /^(?:fast_food_restaurant|sandwich_shop|doner_kebab_restaurant|falafel_restaurant|hot_dog_restaurant|food_truck_stand|taco_restaurant|friterie|flatbread_shop)$/,
    tags: { amenity: 'fast_food' },
  },
  { is: /^(?:pub|irish_pub|gastropub)$/, tags: { amenity: 'pub' } },
  { is: /^beer_garden$/, tags: { amenity: 'biergarten' } },
  { is: /^dance_club$/, tags: { amenity: 'nightclub' } },
  { is: /^hostel$/, tags: { tourism: 'hostel' } },
  { is: /^bed_and_breakfast$/, tags: { tourism: 'guest_house' } },
  { is: /^motel$/, tags: { tourism: 'motel' } },
  { is: /^service_apartment$/, tags: { tourism: 'apartment' } },
  { is: /^(?:hotel|inn|resort)$/, tags: { tourism: 'hotel' } },
  { is: /^(?:cafe|coffee_shop|tea_room)$/, tags: { amenity: 'cafe' } },
  { is: /^(?:restaurant|bistro|diner|tapas_bar|fondue_restaurant)$/, tags: { amenity: 'restaurant' } },
  { is: /^bar$/, tags: { amenity: 'bar' } },
];

/** A narrow kind that says what a restaurant cooks: "sushi_restaurant". */
export const CUISINE_IN_KIND = /^(.+)_restaurant$/;
