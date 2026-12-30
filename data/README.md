# data

One folder per city, `guides.json`, the guides that a program may read, `world.json`, the list of all the other cities,
and `report-card.json`, which says how the places of the whole world are judged.
[ADR 0013](../docs/adr/0013-how-the-files-of-a-city-are-made.md) says how the files are made, and why.

| File            | What it holds                                                                                                             | Who writes it                                            | Licence                                                                                 |
| --------------- | ------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `city.json`     | its language, fares, eating times, public holidays, where its open data are, and `onMap`: which one of `world.json` it is | by hand, or `npm run facts -w sources` for a new city    | [MIT](../LICENSE), as the code                                                          |
| `evidence.json` | what each page that was read says of a place, with its address and day                                                    | by hand, or `npm run evidence -w sources` for a new city | [MIT](../LICENSE), as the code                                                          |
| `places.json`   | the places worth proposing, with the reasons                                                                              | `npm run make -w sources`                                | [ODbL](https://opendatacommons.org/licenses/odbl/1-0/), © OpenStreetMap contributors    |
| `map.json`      | what the map has around the city, for whoever looks for the place to report                                               | `npm run make -w sources`                                | [ODbL](https://opendatacommons.org/licenses/odbl/1-0/), © OpenStreetMap contributors    |
| `stays.json`    | the beds, and the tourist tax: the one that `city.json` says, or the one in their prices                                  | `npm run make -w sources`                                | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), Inside Airbnb                |
| `events.json`   | the events of the next year, and the exhibitions                                                                          | `npm run make -w sources`                                | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), the city that publishes them |

A folder without its `evidence.json` is of a city that somebody is still preparing: the job of the night does not make
it, and the app does not show it. Where a city has no beds or no events, the app says that it knows none.

Each file that a program writes begins with its `attribution`: whoever shows its data shows that too. A
[job](../docs/adr/0014-the-files-are-made-every-night.md) makes them again every night, for the site, with what people
report. The ones here are of the last time that somebody committed them.

`guides.json` says of each guide where it is, which country it writes about, or which city all of its pages are about,
and on what it writes `forVisitors`: there it says how well known a place is, and not how good. `conditions` is the page
where it says what programs may do, and the day it was read: null when the site has none. A site gets in when it lets
the programs of the AIs in, when it does not reserve its pages, and when its pages are not a selection of places to be
taken whole.

The hours of the museums of Bologna are in
[an open table of the city](https://opendata.comune.bologna.it/explore/dataset/musei_gallerie_luoghi_e_teatri_storici/),
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), Comune di Bologna.

`world.json` has every city and town of OpenStreetMap, with its country and how many people live there, so that anybody
can ask for theirs ([ADR 0023](../docs/adr/0023-a-city-when-somebody-asks-for-it.md)). `npm run world -w sources` writes
it: it takes hours, and once a year is enough. Its licence is the ODbL, as for all that comes from the map. Without it
the app offers only the cities that are ready.

`report-card.json` has thirty cities drawn by lot, and the evening that the app has to plan in each with the places of
the whole world alone ([ADR 0028](../docs/adr/0028-the-places-of-the-whole-world.md)). They were drawn before looking at
what they have, and none is ever taken away: with others the marks could not be compared. The last ten were added to try
a rule that had been decided after seeing the marks of the first twenty.

## Something is wrong

Correct `evidence.json` or `city.json`, never the others: the next `make` would write them again. A place that is in the
wrong spot, has closed or has other hours is better corrected on [OpenStreetMap](https://www.openstreetmap.org/), where
everybody finds it right.

- **Each fact has the page that says it, and its day.** An amount that no page writes is added up from the menu, and
  `of` says how: "a first 14, a main 20, cover about 2". What is a guess says "about".
- **The price of a whole meal is written as `meal:` and the site that says it,** so that the app does not show it as the
  price of a dish.
- **An opinion is a page that recommends a place, or advises against it.** To be named is not enough: that is
  `"neutral"`. When a page reports the choice of another guide, `by` says whose it is.
- **No sentence is copied from a guide,** only what it praises, in a word or two.
- **A place that is not proposed goes in `leftOut`,** with the reason, so that nobody adds it again by mistake.
- **When too many gems arrive for a city in one day, they wait** and the job of that night fails: its page says which
  day it was. Look at them ([how](../api/README.md)), and then write the day in `city.json`, in `reportsChecked`:
  `["2027-01-16"]` ([ADR 0021](../docs/adr/0021-what-the-reports-change.md)).

Then make the files again, and look at what changed:

```bash
npm run make -w sources bologna
git diff --stat data
```
