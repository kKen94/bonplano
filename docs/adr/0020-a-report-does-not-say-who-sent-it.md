# 0020. A report speaks of a place, and never says who sent it

- **Status:** accepted, 2026-12-28
- **Criteria:** P13, P14, U1, U2, U5, M1, M2

## Context

"Report a hidden gem" and "It was closed!" need something that receives them ([0004](0004-cloudflare.md)), and so does
whoever asks for a city that is not ready ([0023](0023-a-city-when-somebody-asks-for-it.md)). There is no account, the
server keeps no personal data (U1), and each person has to count once for each place
([0009](0009-reported-gems-count.md)). What people write in their own words can hold somebody's name, and has to be read
before it is shown.

## Options

How to hear each person once:

1. **The phone remembers what it has already reported,** and each report has a number drawn at random. Nothing says that
   two reports come from the same person. Whoever empties the browser can report the same place again.
2. **A code for each place, made from a secret that stays on the phone.** The api recognises a phone that comes back to
   the same place. The secret goes away when the browser is emptied, as the list of option 1 does, so it stops nobody
   else.
3. **The internet address.** It is personal data, it changes often, and many people on the same mobile network can share
   one.
4. **An account, or a proof that the phone is a real one.** The surest. The first asks who they are. The second works in
   an app from a store, and on a site it takes the service of somebody else (U2).

## Decision

Option 1.

- **A gem is a place and what one goes there for:** breakfast, a restaurant, a pizza, street food, a drink or something
  to see. The place is picked from a list of the ones on the map, so that nobody has to guess which one it is; one that
  the map has twice is there once. Only who says that they live there can send it.
- **"It was closed!" is a place, a day and an hour:** the ones of the stop in the plan.
- **A city that somebody would like is the city,** and nothing else.
- **The only words that somebody writes are the name and the street of a place that the map does not have.** Only who
  maintains the app reads them, on their own machine. The page of a night's run is public, so it says how many there
  are, and not what they say.
- **The internet address is never written.** Cloudflare counts how many requests come from each one in a minute, and its
  log of the requests is off, because it would keep the address.
- **A report is not lost, and does not count twice.** The phone keeps it until the api says that it has it, and sends it
  again with the same number.
- **No address gives the reports out.** The job that makes the cities every night reads them with a key that can only
  read. In the files of a city, which anybody can open, there is how many people report a place, and never when.
- **Whoever sent a report can see it,** in a list that stays on their phone. A place found closed can be taken back
  there: that phone proposes it again.
- **A page of another site cannot send one** in the name of who is visiting it.

| What is kept                         | For how long                                      |
| ------------------------------------ | ------------------------------------------------- |
| a gem                                | two years, then the same person can send it again |
| a place found closed                 | thirty days                                       |
| the name and street of a missing one | ninety days                                       |
| a city that somebody would like      | a year                                            |

Cloudflare can bring a database back to any minute of the last seven days: what is deleted is really gone a week later.
Its log says what broke, and never what was in a report.

| Limit                                 | Beyond it                           |
| ------------------------------------- | ----------------------------------- |
| ten requests a minute from an address | the phone tries again later         |
| a thousand reports a day in all       | the phone tries again the day after |
| two kilobytes for a report            | it is refused                       |

## What was measured

The list of what can be reported within seven kilometres from the middle of Bologna has 2,809 places, with their streets
and without the chains, and weighs 58 KB when it travels compressed. In a smaller circle Rome weighs two and a half
times as much as Bologna, and Paris more than five. It is downloaded only by who opens the page.

## Consequences

- **One person can pretend to be many.** Nothing here stops them: it is why the reports count little
  ([0021](0021-what-the-reports-change.md)).
- **There is no "why" to write.** What to order there, and how much one spends, would be useful. They need a way to be
  checked first.
- **Beds cannot be reported.** A home is where somebody lives, and nobody knows the prices of most hotels.
- **The page about privacy has to say all this** before the site opens to everybody, with who answers for it.
