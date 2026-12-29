# 0023. A city is prepared when somebody asks for it

- **Status:** accepted, 2026-12-28; [0025](0025-a-program-reads-the-guides.md) says how a city is prepared, and that a
  large one takes days, not one
- **Criteria:** W1, U1, U5, M1, M2

## Context

The app answers for one city, whose guides were read once and noted ([0013](0013-how-the-files-of-a-city-are-made.md)).
The goal is the whole world, and nobody can choose in advance which cities people will want.

Where a place is, the open map says at once. Which ones are worth it takes reading what the guides of that city write.
In a trial on Lisbon, Berlin, Madrid and Singapore a program read 580 pages of 15 guides in three minutes, and found
between 150 and 420 names in each city: names, not hidden gems yet. Telling the advice from the rest takes an AI, and
what a free one can read in a day is about one city.

## Options

1. **We choose the cities, and prepare them one by one.** What is there is good. Most people never find their own.
2. **Everything is asked when somebody chooses a city.** Nothing to keep. But the free servers of the map
   [are not made for that](https://wiki.openstreetmap.org/wiki/Overpass_API#Public_Overpass_API_instances): the main one
   discourages apps, the others are often busy. The same guides would be read again for each person, and the free AI
   would be over with the first one of the day.
3. **All the cities, in advance.** At one a day, the cities alone take more than thirty years, and most of them nobody
   will ever open.
4. **A city is prepared when somebody asks for it, and then it is there for everybody.** The first person waits.

## Decision

Option 4.

- **The app finds any city or town of the world by its name,** the local one or the one in a language of the app. When
  it is ready it opens. When it is not, the app says so, and one can ask for it.
- **To ask is a report like the others** ([0020](0020-a-report-does-not-say-who-sent-it.md)): which city, and nothing on
  who asks. A phone asks once for each city, and the request is kept for a year.
- **The page of each night's run lists the cities that people would like,** the most wanted first, without the ones that
  are ready and the ones that do not exist.
- **The list of the cities comes from OpenStreetMap,** in `data/world.json`: what the map calls a city or a town, with
  its country and how many people live there. `npm run world -w sources` makes it again, and once a year is enough. The
  build cuts it into 251 small files by how the names begin, so that whoever looks for a city downloads one of them.

What prepares a city by itself is still to be built. Until then the ones that people ask for wait for somebody to have
their guides read, as 0013 says.

## What was measured

On 28 December 2026 OpenStreetMap had 11,806 cities and 102,717 towns with a name. Italy has 1,325 of them, and for
1,307 the map knows how many people live there.

The list of the whole world was ready the day after, one country at a time: 114,512 cities and towns of 237 countries.
It weighs 9 MB, and a phone downloads one of its 251 files: the largest has 3,637 cities and weighs 294 KB, 76 when it
travels compressed, and half of them less than 20.

## Consequences

- **The first person waits a day, or more when there is a queue.** The app does not promise when, because nobody knows.
- **Nobody is told that their city is ready:** the api does not know who asked (U1). They find it when they come back.
- **The most visited cities have to be ready before the app opens to everybody,** or most people would find nothing.
- **Villages are not in the list.** The map calls that Amalfi, Capri and San Gimignano too. There are
  [1.7 million of them](https://taginfo.openstreetmap.org/tags/place=village), more than fourteen times as many, and the
  list would weigh as much more: it will be decided on what people look for.
- **A city that two countries claim, or that is in a territory of another one, is listed once,** in the smaller of the
  two. The borders are the ones of the map.
- **One person can ask many times,** as for the other reports. All they gain is that a city is prepared before others.
