# sources

Makes the files of a city, in [`data`](../data/README.md), from the open data and from what was read about it
([ADR 0013](../docs/adr/0013-how-the-files-of-a-city-are-made.md)).

```bash
npm run make -w sources          # every city in data/
npm run make -w sources bologna  # that one
```

It needs no key. The first time it takes a quarter of an hour or more: it asks for one page a second at most, and the
agenda of Bologna has hundreds. What it read stays in `sources/.cache/`, half a day for the open data and a week for the
pages of the events that are not near. At the end it says how much there is, and what to look at: a place that is not on
the map any more, an event whose page is gone.

When a source does not answer, or when less than half of a list is left, the files of that city stay as they were.
[A job on GitHub](../.github/workflows/cities.yaml) runs the same command every night
([ADR 0014](../docs/adr/0014-the-files-are-made-every-night.md)), and its page shows what it said.

## What it asks, and to whom

| From                                                              | What                                                      |
| ----------------------------------------------------------------- | --------------------------------------------------------- |
| [OpenStreetMap](https://wiki.openstreetmap.org/wiki/Overpass_API) | the places of `evidence.json`, and nothing else           |
| [Inside Airbnb](https://insideairbnb.com/get-the-data/)           | the newest table of the beds, for the area of `city.json` |
| the agenda of the city                                            | its table, and the page of each event                     |

It opens a page made for people only when the site's `robots.txt` lets programs do it. It never opens the pages of the
guides: what they say is in `evidence.json`.

## Another city

1. Write its `city.json`, as [the one of Bologna](../data/bologna/city.json): every number has its page and its day.
   `bedsArea` is the end of an address in the list of Inside Airbnb. A holiday that comes back on the same day is
   written without its year, as "12-25", and one that moves with it, as "2027-03-29"; `until` is the last day that they
   are known for.
2. Read its guides, and note what they say in `evidence.json`. Before reading a site, look at its `robots.txt` and at
   its conditions ([ADR 0005](../docs/adr/0005-open-data-only.md)).
3. If its agenda is not written as the one of Bologna, it needs a reader: `AGENDA_PAGE`, `SHOW_TIMES`, `AGENDA` and
   `EVENT_WORDS`, in [src/constants.ts](src/constants.ts), are about that one and in Italian.

## The tests

```bash
npm test -w sources
```

They never go on the network: [a guard](__tests__/setup/network-guard.ts) stops whoever tries. The city they use is made
up.
