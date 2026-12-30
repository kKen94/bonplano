# 0028. The places of the whole world are made all together

- **Status:** proposed, 2026-12-30
- **Criteria:** P10, T3, T4, T5, W1, W3, U5, M1, M2, M4

## Context

A city is prepared when somebody asks for it ([0023](0023-a-city-when-somebody-asks-for-it.md)). The first person waits
for days, what a ride costs and where the events are is still written by hand, and all of it begins with a question to a
server that is often busy ([0024](0024-the-map-is-asked-to-an-open-server.md)): on the evening of 29 December it refused
53 questions out of 62. Done like that, a thousand cities take years, and somebody who looks after them.

What every city needs in the same way is where people eat, drink and sleep, what there is to see, and when it is open.
That is published for the whole world at once, in two open lists that are made again all the time:

- the map of [OpenStreetMap](https://registry.opendata.aws/osm/): one file of 97 GB, every week;
- the places of [Overture Maps](https://docs.overturemaps.org/guides/places/), which companies share: 99 million, in 13
  GB, every month.

The computers that GitHub lends to an open project are free
([4 processors, 16 GB of memory, 14 GB of disk](https://docs.github.com/en/actions/reference/runners/github-hosted-runners),
six hours at a time). The map does not fit on their disk.

## Options

1. **A question to the server of the map for each city.** Nothing to build. It is what we do today, and 114,512 cities
   and towns are more questions than a server of volunteers should get.
2. **The map cut by country,** as [Geofabrik](https://download.geofabrik.de/) publishes it. Small files, every day. Its
   `robots.txt` asks programs not to take them.
3. **Overture alone.** One list, and a third of the work. It has no opening hours, and it is full of places that are not
   there: in five cities where many people draw the map, that has 76% of the places that Overture is at least 99% sure
   of, and 22% of the others.
4. **The map and Overture, with tools that exist:** `osmium` for the first and DuckDB for the second. Less code of ours.
   To know where a building is `osmium` reads the map
   [up to three times](https://docs.osmcode.org/osmium/latest/osmium-tags-filter.html), each time from the beginning to
   the end of one connection that cannot break. They are also two programs that have to be on every machine.
5. **The map and Overture, read by a program of ours while they arrive.** Once, in pieces that are asked for again when
   they break, and only what is needed stays on the disk. It is about 1,200 lines that read two public formats, and one
   library with no dependencies for the second.

## Decision

Option 5. `npm run base -w sources` makes the base: the places of the whole world, in small files by where they are. A
city is no longer something to prepare, it is a part of the base.

- **What gets in** has a name, and is a place where one eats, drinks or sleeps, or something to see. What closed does
  not, and neither do the chains: the ones that are marked, and the names that are marked elsewhere or that five places
  of the same city have.
- **The map comes first,** because anybody can look at it and correct it. Overture says what the map does not (a site,
  an address), confirms a place or says that it closed, and adds the places that it is at least 99% sure of. Two places
  are the same when they are within 150 metres and one has all the words of the name of the other.
- **Each place says whether one source has it or two.**
- **A file has 4,000 places at most.** Where there are more of them the files are for smaller parts of the world, so a
  phone downloads a few files for a city, and for a village too.
- **The base is judged by cities drawn by lot** before looking at them, in
  [data/report-card.json](../../data/report-card.json): ten where people travel, and twenty of any kind. The app has to
  propose five evenings, with a bed and a dinner, in all of the first ones, and in at least six in ten of the others,
  looking up to 15 km from the centre.

[`world.yaml`](../../.github/workflows/world.yaml) makes it on GitHub. For now somebody starts it: this decision is
accepted when a run has made the whole base, with room to spare.

## What was measured

On 30 December 2026, on a laptop, with pieces of the map from six points of the file, 1.5 million places of Overture,
and all that the map has within 12 km of the first twenty cities, and within 15 km of those of the last ten that needed
it:

- One of its processors reads 50 to 65 MB of the map in a second where the points are, and 110 where the lines are: 25
  minutes for the whole of it, and 4 for Overture. The ones of GitHub will be slower.
- **The ten cities where people travel have their five evenings,** all within 3 km of the centre, and all with something
  to do after dinner.
- **Of ten cities of any kind six do.** In Jammikunta, Matongo, Wuhua and Lafia the open data has nowhere to eat.
- **At first they were four,** because every evening had to have a bar as well. That an evening can end with dinner
  ([0029](0029-an-evening-can-end-with-dinner.md)) was decided after seeing it, so it was tried on ten more cities,
  drawn by lot afterwards: seven have their five evenings. With a bar in each evening they would be six.
- **Within 3 km of the centre the cities of any kind would not be enough:** five of the first ten, and four of the
  others. Nobody had said beforehand how far one may look, only how many cities there had to be.

## Consequences

- **Nobody waits for a city, and nobody prepares it,** once the app reads the base. It does not yet.
- **The base alone knows no hidden gems.** It says that a place is there, not that it is good: that comes from the
  guides and from people, and the app has to say which of them it knows of (T5).
- **Where few people draw the map the app will know little,** as in seven of the twenty cities of any kind. It has to
  say so, and to ask whoever lives there.
- **How far the app looks is still to be decided.** In iBhayi and in Girardota all five evenings are from 7 to 14 km
  from the centre, in the towns nearby: it is fine for who has a way to get there, and the page has to say it.
- **The files are under the licence of the map,** the ODbL, and name the companies that share their places with
  Overture. The page of the sources will have to show both, with the notice of Foursquare.
- **A base cannot get old.** Overture deletes a release
  [after sixty days](https://docs.overturemaps.org/release-calendar/), so that whoever asked to be taken out of it
  really is. Ours has to follow: when it has not been made again for two months, what comes from Overture alone has to
  go.
- **A base much smaller than the one before must not take its place,** as for the files of each night
  ([0014](0014-the-files-are-made-every-night.md)). It comes with the step that puts it online.
- **GitHub lends its computers to make and to publish the project,**
  [not to serve it](https://docs.github.com/en/site-policy/github-terms/github-terms-for-additional-products-and-features#actions):
  a base every month is that, reading the guides of the world every night would not be.
- **What starts it every month is still to be built.** GitHub
  [stops its own clock](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows)
  after sixty days in which nobody changes the repository: the one of Cloudflare, which goes on, is to be tried.
- **When it is accepted,** it changes 0005, which gets a source more, 0023, where a city had to be prepared, and 0024,
  because nobody asks the server of the map any more.
