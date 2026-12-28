# 0024. The map is asked to a server that is open to any project

- **Status:** accepted, 2026-12-28
- **Criteria:** T4, T5, M1, M2

## Context

The job of every night ([0014](0014-the-files-are-made-every-night.md)) asks OpenStreetMap for the places that were
noted and, since people can report others ([0021](0021-what-the-reports-change.md)), for all that has a name around the
city. It asked the main public server. The page that lists them says that this one
[is only for who works on the map](https://wiki.openstreetmap.org/wiki/Overpass_API#Public_Overpass_API_instances), and
advises apps against it.

## Options

1. **The main server, all the same.** One question a night is little, and it answers in seconds. But its page says no.
2. **Another public server.** The same page lists the ones that are open to any project. They need no key and cost
   nothing (M2). They are run by volunteers, and often busy.
3. **The whole map of a country, downloaded every night.** Nobody would be asked anything else. But
   [Italy is 2.1 GB](https://download.geofabrik.de/europe/italy.html), for the 2,900 places of one city.
4. **A server of our own.** It is the only one that would always answer, and it is never free (M2).

## Decision

Option 2, the server of [Private.coffee](https://overpass.private.coffee/), a non-profit association in Austria.

- **One question a night for each city,** with everything in it. It declares the little time and memory that it needs,
  because a busy server lets in
  [only what fits in half of what it has left](https://dev.overpass-api.de/overpass-doc/en/preface/commons.html).
- **It waits as long as the server asks, and tries again for a quarter of an hour.**
- **It says whose program it is, and where to find who makes it,** as the server asks. To the other sources it names
  nobody.
- **When nobody answers, the map of the nights before will do, for two weeks at most.** Few places open or close in the
  meantime, while a concert is cancelled from one day to the next: the events, the beds and the reports are made all the
  same. The files say which day the map is of, and so does the page of the run. This changes 0014, where one source that
  did not answer left the whole city as it was. For the other sources it is still so.

## What was measured

On 28 December, between half past eight and half past nine in the evening, the server refused about three questions in
four, at once. The one about Bologna, when it was let in, took from 10 to 16 seconds: 2,880 places, 1.6 MB.

## Consequences

- **The service of an association can end, or change its conditions.** Its address is in one constant, and the page of
  the public servers has others.
- **After two weeks without an answer the city is not made any more,** the run fails, and GitHub writes an email.
- **A city much larger than Bologna may need more time or memory** than the question declares: the run would say that
  the answer was not whole.
