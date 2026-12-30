# Idea, criteria and constraints

## The idea

You say how much you want to spend, where and when. The app puts together an evening, a day or a trip: where to eat,
where to sleep and what to do, with the places that are worth more than they cost and that few people talk about.

Nobody can pay to be in it, or to be higher up. There is no advertising, no commission and no profit: the code is open,
and running it has to cost nothing.

## What it has to do

The decisions already made, written so that they can be checked. The other documents cite them by their code.

### The plan

| Code | Criterion                                                                                                                                                                    |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P1   | The budget is typed freely, from 10 to 999,999. There are no price bands to choose from.                                                                                     |
| P2   | The total has everything in it: beds, tourist tax, cover charge, transport. What has no known price is listed as not included.                                               |
| P3   | A plan stays on one level: nobody sleeps in a four-star hotel and then eats a slice of pizza to make ends meet.                                                              |
| P4   | A plan uses the budget as far as good places allow: from 90% on it is as good as used. Whoever asks to spend more gets plans that use more of it.                            |
| P5   | When the budget is too small, the app says the smallest one that works. When a little more would change the evening, it says so: at most 30% more.                           |
| P6   | When money is left over, the app says so and offers the "luxury" button: a step outside the idea, and called that.                                                           |
| P7   | The first proposal comes at once. Four more follow, of different kinds.                                                                                                      |
| P8   | Eating, sleeping and going out are all there from the first release, and each can be switched off.                                                                           |
| P9   | The kind of dinner is a choice: pizza, street food, or restaurant, trattorie included. Street food is never mixed with the places where you sit down.                        |
| P10  | Chains are left out.                                                                                                                                                         |
| P11  | The events of the day are in the plan, in the categories the person likes. If dinner up to an hour earlier catches one, the app says it.                                     |
| P12  | A plan can be half a day, a day or several days, with breakfasts, lunches, markets, museums and exhibitions.                                                                 |
| P13  | A stop can be swapped, or reported as closed ([0021](adr/0021-what-the-reports-change.md)). "Free today" and "Report a hidden gem" have their own pages.                     |
| P14  | From the first release, the gems that people report count in the order of the places ([0009](adr/0009-reported-gems-count.md), [0021](adr/0021-what-the-reports-change.md)). |
| P15  | In a trip nobody goes back to the same restaurant, bar or museum, unless there is no other ([0018](adr/0018-a-trip-does-not-go-back.md)).                                    |
| P16  | Where to sleep is a choice: a whole place, a hotel, a B&B. A room in somebody's home only for who asks for it ([0019](adr/0019-the-kinds-of-beds.md)).                       |
| P17  | Where the app knows nothing to do besides dinner, an evening ends with it, and says so ([0029](adr/0029-an-evening-can-end-with-dinner.md)).                                 |

### Trust

| Code | Criterion                                                                               |
| ---- | --------------------------------------------------------------------------------------- |
| T1   | No place gets in, or goes up, for money.                                                |
| T2   | No invented reviews, by people or by programs.                                          |
| T3   | Every place says why it was chosen, where each fact comes from and when it was checked. |
| T4   | A place is never proposed at a time when it is known to be closed, for the whole stay.  |
| T5   | What the app does not know, it says it does not know.                                   |

### Everywhere in the world

| Code | Criterion                                                                                                                                                                       |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| W1   | The code knows no city. Taxes, fares, cover charges, opening habits and the words for a cuisine are data, with their source and date, and are checked again regularly.          |
| W2   | The texts are outside the code, one file per language. English is the first, and every other language has all of its texts ([0008](adr/0008-one-set-of-pages-per-language.md)). |
| W3   | Any city can be asked for. The most wanted ones are prepared first, and a city that is ready is ready for everybody ([0023](adr/0023-a-city-when-somebody-asks-for-it.md)).     |

### People

| Code | Criterion                                                                                                                           |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------- |
| U1   | No account is needed to use the app, and the server keeps no personal data ([0020](adr/0020-a-report-does-not-say-who-sent-it.md)). |
| U2   | The site sends no request to anyone else: fonts and files are its own.                                                              |
| U3   | The app follows the phone, light or dark. Every text has a contrast of at least 4.5 to 1.                                           |
| U4   | It works on a 360-pixel screen, with a screen reader and with large text.                                                           |
| U5   | The plan is computed on the phone: once a city has been downloaded, it works without a network.                                     |

### Who maintains it

| Code | Criterion                                                                                                                                                                                                               |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M1   | One person can maintain it: `npm run verify` runs on their machine the same checks as the CI.                                                                                                                           |
| M2   | The fixed cost is zero, and no surprise bill is possible: every service stops at its free limit.                                                                                                                        |
| M3   | The product's name is written in one file.                                                                                                                                                                              |
| M4   | Once the app is out nobody has to do anything: what gets old is made again by itself, and whoever maintains it hears only of what broke. It is so when the app has been online for 30 days without anybody touching it. |

## The constraints, with their numbers

Checked on 24 December 2026, the map and the AI on the 28th.

| What                         | Limit                                                                                                                                                                      | What follows                                                                                                    |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Static files on Cloudflare   | [free and unlimited](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/); 20,000 files, 25 MiB each                                          | The cities are files, not rows of a database                                                                    |
| Requests to the api          | [100,000 a day](https://developers.cloudflare.com/workers/platform/limits/)                                                                                                | Only reports go to it: the plan is computed on the phone                                                        |
| Rows written in the database | [100,000 a day](https://developers.cloudflare.com/d1/platform/pricing/)                                                                                                    | More than the reports will ever be                                                                              |
| Questions to the map         | the main server [is for who edits the map](https://wiki.openstreetmap.org/wiki/Overpass_API#Public_Overpass_API_instances); others are open to any project, and often busy | One question a night for each city, never from a phone ([0024](adr/0024-the-map-is-asked-to-an-open-server.md)) |
| The AI that reads the guides | [10,000 neurons a day](https://developers.cloudflare.com/workers-ai/platform/pricing/), and then it stops                                                                  | A small city is read in one night, a large one in a week ([0025](adr/0025-a-program-reads-the-guides.md))       |
| Weather, from Open-Meteo     | [fewer than 10,000 calls a day](https://open-meteo.com/en/terms), for projects without advertising                                                                         | It is asked once per city and saved, never by each phone                                                        |
| The stores                   | App Store [99 dollars a year](https://developer.apple.com/programs/enroll/), Play Store 25 dollars once                                                                    | The site comes first, and installs on the home screen                                                           |
| Google's data on places      | in Europe, only for [nine uses](https://cloud.google.com/terms/maps-platform/eea-places-api-permitted-uses), and ranking restaurants is not one of them                    | It is left out, even paying ([0005](adr/0005-open-data-only.md))                                                |

## Still open

- The identifier the stores want, which can never change afterwards.
- Whether the places of the whole world can be made all together, on the free computers of GitHub
  ([0028](adr/0028-the-places-of-the-whole-world.md)): then no city would have to be prepared.
- How a city prepares itself from beginning to end ([0023](adr/0023-a-city-when-somebody-asks-for-it.md)). A program
  reads its guides ([0025](adr/0025-a-program-reads-the-guides.md)), but a large one takes a week of what the AI gives
  for free, and a small one has few guides that may be read. Its facts come from the open data
  ([0026](adr/0026-the-facts-of-a-new-city.md)), but for what a ride costs and where its events are, which are still
  written by hand.
- How good the score is, place by place: [0007](adr/0007-scoring-without-stars.md) was accepted on the impression of one
  person. The app will ask the people who live there whether they would go back.
- The live price of a room, which needs the written permission of whoever publishes it
  ([0005](adr/0005-open-data-only.md)).
- How somebody keeps a plan as it is: today its address opens the plan of that day
  ([0015](adr/0015-a-plan-is-in-its-address.md)).
- How to plan where the places are kilometres apart: today a plan goes on foot or by public transport
  ([0010](adr/0010-how-an-evening-is-put-together.md), [0011](adr/0011-how-a-trip-is-put-together.md)), and the
  countryside takes a car.
