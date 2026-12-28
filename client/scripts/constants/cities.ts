/**
 * Where the files of the cities are made, where the site keeps the copy that people download, and the list of all the
 * cities of the world, among which somebody can ask for a new one.
 */
export const CITIES = { from: '../data', to: 'public/cities', world: '../data/world.json' } as const;

/** The files that the app reads. The evidence behind them is for who checks it, and does not travel. */
export const CITY_FILES = ['city.json', 'places.json', 'stays.json', 'events.json', 'map.json'] as const;
