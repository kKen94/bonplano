# sources

Makes the files of a city, in [`data`](../data/README.md), from the open data and from what was read about it
([ADR 0013](../docs/adr/0013-how-the-files-of-a-city-are-made.md)).

```bash
npm run make -w sources              # every city in data/
npm run make -w sources bologna      # that one
npm run evidence -w sources florence # what the guides say of a new city
npm run world -w sources             # the list of the cities of the world
```

Only the third needs a key: [what it does](#what-the-guides-say). The first time a city takes a quarter of an hour or
more: it asks for one page a second at most, and the agenda of Bologna has hundreds. The list of the world takes hours,
one country at a time, and once a year is enough. What it read stays in `sources/.cache/`, half a day for the open data
and a week for the pages of the events that are not near. At the end it says how much there is, and what to look at: a
place that is not on the map any more, an event whose page is gone.

When a source does not answer, or when less than half of a list is left, the files of that city stay as they were. Only
the map can be older: when its server does not answer, the one of the last two weeks will do, and the files say of which
day it is. [A job on GitHub](../.github/workflows/cities.yaml) runs the same command every night
([ADR 0014](../docs/adr/0014-the-files-are-made-every-night.md)), and its page shows what it said. It fails, and GitHub
writes an email, when a city was not made or when too many gems arrived in one day
([ADR 0021](../docs/adr/0021-what-the-reports-change.md)).

## What people report

The command reads the reports from the database of the [api](../api/README.md) when it finds these three settings, and
says so when it does not. On GitHub they are secrets of the repository. The key can only read: in Cloudflare it is a
token with the permission "D1 Read", and nothing else. It opens every database of the account, so this one is better on
an account of its own.

| Setting            | What it is                    |
| ------------------ | ----------------------------- |
| `REPORTS_ACCOUNT`  | the id of the account         |
| `REPORTS_DATABASE` | the id of the database in use |
| `REPORTS_KEY`      | the key                       |

Nothing that people wrote is kept on the disk or printed: the pages of the runs are public. They say how many reports
there are, which places were found closed, and which cities people would like.

## What it asks, and to whom

| From                                                              | What                                                                                             |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| [OpenStreetMap](https://wiki.openstreetmap.org/wiki/Overpass_API) | the places of `evidence.json`, what else has a name around the city, and the cities of the world |
| [Inside Airbnb](https://insideairbnb.com/get-the-data/)           | the newest table of the beds, for the area of `city.json`                                        |
| the agenda of the city                                            | its table, and the page of each event                                                            |

The map is asked to [the server of Private.coffee](https://overpass.private.coffee/), a non-profit association, which is
open to any project. The main one of OpenStreetMap is for who edits the map. It is often busy: the command waits as long
as it asks, and tries again for a quarter of an hour
([ADR 0024](../docs/adr/0024-the-map-is-asked-to-an-open-server.md)).

It opens a page made for people only when the site's `robots.txt` lets programs do it. Only `evidence` opens the pages
of the guides: for the others, what they say is in `evidence.json`.

## What the guides say

`npm run evidence -w sources florence` writes the `evidence.json` of a city that nobody has read about. It reads its
`city.json` and [the list of the guides](../data/guides.json), and then:

1. finds the pages of each guide with the city in their address, in the list that the site keeps for programs: at most
   600 for a guide, some from every section. The ones with only the name of a place in their address have to be about
   the city: to name it twice, or after a number, as an address does. It leaves out what is on another site, and what
   the site [reserves](https://www.w3.org/community/reports/tdmrep/CG-FINAL-tdmrep-20240510/) from the programs;
2. looks in them for the names of the places of the map: a name that is a word like the others counts only with its
   street, or with what the place is, beside it, and one that is almost always something else ("Dante", in Ravenna) only
   with its street;
3. asks an AI whether who writes recommends the place, whose opinion it is, and what the place is for. It chooses among
   answers that are written already, and says how sure it is: it writes nothing. It is asked only about the places that
   a page speaks of (in its title, at the beginning of a line, or more than once), and on three pages of a guide at
   most;
4. where a page that has an opinion writes some amounts near the name, asks which one is what a person spends there: the
   AI chooses one of them, or none, so it cannot say an amount that is not there;
5. notes the address, the author, the day, the opinion and the amount. The words of the guide are not kept.

The AI is the one of Cloudflare, which
[keeps no text and learns nothing from it](https://developers.cloudflare.com/workers-ai/platform/data-usage/). It wants
two settings:

| Setting      | What it is                                                                                           |
| ------------ | ---------------------------------------------------------------------------------------------------- |
| `AI_ACCOUNT` | the id of the account                                                                                |
| `AI_KEY`     | a token with the permissions "Workers AI Read" and "Workers AI Edit", and nothing else: it asks both |

What is free ends every day, and a large city takes more than one. When it is over the command writes nothing and fails:
the same one goes on the day after, from the answers in `sources/.answers/`. It never writes over an `evidence.json`
that is there.

Where no page says what one spends, the price is guessed as for the others: it takes five known ones of the same kind,
or the places are not listed. Tickets are not looked for yet. Somebody has to read what it wrote before it is used.

## Another city

1. Write its `city.json`, as [the one of Bologna](../data/bologna/city.json): every number has its page and its day.
   `bedsArea` is the end of an address in the list of Inside Airbnb. A holiday that comes back on the same day is
   written without its year, as "12-25", and one that moves with it, as "2027-03-29"; `until` is the last day that they
   are known for.
2. Read its guides, and note what they say in `evidence.json`, or let [the command](#what-the-guides-say) do it. Before
   a site is read, look at its `robots.txt` and at its conditions ([ADR 0005](../docs/adr/0005-open-data-only.md)): the
   ones of `guides.json` say when it was done, and on which page.
3. If its agenda is not written as the one of Bologna, it needs a reader: `AGENDA_PAGE`, `SHOW_TIMES`, `AGENDA` and
   `EVENT_WORDS`, in [src/constants/agenda.ts](src/constants/agenda.ts), are about that one and in Italian.

## The tests

```bash
npm test -w sources
```

They never go on the network: [a guard](__tests__/setup/network-guard.ts) stops whoever tries. The city they use is made
up.
