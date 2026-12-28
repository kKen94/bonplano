# 0014. The files of a city are made again every night

- **Status:** accepted, 2026-12-28; [0024](0024-the-map-is-asked-to-an-open-server.md) changes which server of the map
  is asked, and what is done when it does not answer
- **Criteria:** T4, T5, W1, U2, U5, M1, M2

## Context

[0013](0013-how-the-files-of-a-city-are-made.md) has a command that makes the places, the beds and the events of a city,
and somebody has to run it. What it makes gets old: a concert is cancelled or sells out from one day to the next, a
place closes, the prices of the beds come out every three months. Whoever opens the app on a Saturday needs what is true
on that Saturday, and one person will not run a command every day (M1).

## Options

1. **By hand, now and then.** Nothing to build. The first week that nobody does it, the app sends people to a concert
   that was cancelled.
2. **The phone asks the sources, when somebody chooses a city.** Always fresh. But the hour and the price of an event
   are only on its own page, and the agenda of Bologna has 777 of them: at one a second it is a quarter of an hour.
   Every phone would ask somebody else's servers (U2), and nothing would work without a network (U5).
3. **A job on GitHub that writes the new files in the repository.** Everybody would have them. They would also be up to
   365 commits a year that nobody reads, to be taken before every push of whoever works on the code.
4. **A job on GitHub that makes the files and hands them to the site.** The repository keeps the ones of the last time
   that somebody committed them, which is enough to work on the code.

## Decision

Option 4. [`cities.yaml`](../../.github/workflows/cities.yaml) runs every night, for every folder of `data`. The
computers of GitHub are free for a public repository (M2).

- **It asks for little.** What it reads is kept from one night to the next. The pages of the events of the next seven
  days are read again every night, because that is when they are cancelled or sell out; the others once a week.
- **All the files of a city, or none.** When a source does not answer, or a list is less than half of the night before,
  the city keeps the files it had. One city that goes wrong does not stop the others.
- **Somebody gets to know.** When a city was not made the run fails, and GitHub writes to whoever last changed its
  schedule. The page of every run says what to look at: a place that is not on the map any more, a page that does not
  open.
- **Nothing in it has an end that nobody sees.** The table of the beds is looked for every time in the page that lists
  them all, because each one stays there for a year. The holidays that move are written until 2031, and the last year
  before they end the page of the run says so.

## Consequences

- **The site is not online yet.** Until then the files of each night stay for two weeks in the page of the run, and the
  app has the ones of the repository. The step that puts them on the site comes with the site
  ([0004](0004-cloudflare.md)).
- **Whether the sources answer the computers of GitHub is not known** until the first night: some sites refuse them. If
  one does, that is where to look first.
- **GitHub stops a job after sixty days in which nothing changes in the repository,** and a job that does not run cannot
  say so. The app will show which day its data are of, so that old ones are seen.
- **What the guides say is still read once.** A new opinion, or a price that changed, waits for somebody to read the
  page again.
