/** Where the files of the cities are made, and where the site keeps the copy that people download. */
export const CITIES = { from: '../data', to: 'public/cities' } as const;

/** The files that the app reads. The evidence behind them is for who checks it, and does not travel. */
export const CITY_FILES = ['city.json', 'places.json', 'stays.json', 'events.json'] as const;
