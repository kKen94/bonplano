# 0005. Open data only

- **Status:** accepted, 2026-12-24; [0013](0013-how-the-files-of-a-city-are-made.md) changes where the museums come
  from, [0017](0017-the-hours-that-nobody-knows.md) what happens on a holiday, and
  [0026](0026-the-facts-of-a-new-city.md) adds two sources, for the holidays and for the prices of each year
- **Criteria:** P2, T3, T4, W1, M2

## Context

The app needs places, hours, prices and events, in any city. The best known source, Google, allows in Europe
[nine uses](https://cloud.google.com/terms/maps-platform/eea-places-api-permitted-uses) of its data on places, and
ranking restaurants is not one of them.

## Options

1. **Google, or another commercial provider.** Complete, with ratings and hours. Not allowed, or not free, for this use.
2. **Open data, local guides that let programs read them, and each place's own site.** Free, and different in every
   city: hours are missing for many places.

## Decision

Option 2, with these sources:

| What     | From where                                                                                                          |
| -------- | ------------------------------------------------------------------------------------------------------------------- |
| places   | [OpenStreetMap](https://www.openstreetmap.org/copyright), and the registers that cities publish                     |
| opinions | local guides whose `robots.txt` lets programs read them, quoted as a source and never copied                        |
| museums  | in Italy, the [open data of the Ministry of Culture](https://dati.beniculturali.it/), with the weekly hours         |
| events   | the agendas that cities publish                                                                                     |
| beds     | [Inside Airbnb](https://insideairbnb.com/get-the-data/), CC BY 4.0: real prices of a whole city, a few times a year |

Before a source is used, its conditions are read in the version that applies to us, and written here. A guide's whole
selection belongs to its author, in Europe ([directive 96/9](https://eur-lex.europa.eu/eli/dir/1996/9/oj)): taking all
of it needs a written permission.

## Consequences

- The price of a bed is an "about": it is not the price of the chosen night. The app says so, opens the search for that
  night, and the person types the price they find.
- A live price exists, through sites that compare hotels: they allow personal use only, so the app needs their written
  permission first.
- Holidays are not in the weekly hours: a place is proposed on a holiday only if it says it is open.
- In a city with little open data the app says it knows little, instead of proposing what it is not sure of (T5).
