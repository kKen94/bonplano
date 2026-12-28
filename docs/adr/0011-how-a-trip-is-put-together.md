# 0011. A trip is put together as a whole, and a euro is worth the same on every day

- **Status:** accepted, 2026-12-27; [0018](0018-a-trip-does-not-go-back.md) changes what a missing meal and a place that
  comes back weigh, and how far the other proposals are from the first
- **Criteria:** P1 to P9, P11 to P13, T4, T5, W1, U5, M2

## Context

[0010](0010-how-an-evening-is-put-together.md) puts one evening together. A plan can also be half a day, a day or a trip
of several days (P12), with up to six parts a day: breakfast, morning, lunch, afternoon, dinner and evening.

Nobody can try them all. With the lists of Bologna there are about 10^12 ways to fill a day, 10^26 for two nights and
10^85 for a week. And the days depend on one another: they share one budget and one bed, and nobody wants the same
museum twice, or a pizza every night.

The prototype gave each day its part of the money that was left, and filled it from breakfast to night. A choice of the
morning never gave way to a better dinner, or to a better evening three days later.

## Options

1. **The search of 0010, once a day,** with the budget divided by the days. Little to write. A dear concert on Saturday
   is lost while Monday leaves money unspent, and nobody looks at what comes back from one day to the next.
2. **One part after the other, as in the prototype.** Fast, with the limits above.
3. **A general solver.** There are good ones for problems like this. It is a big library to put on a phone, and hours,
   ways and tastes have to be translated into its language.
4. **A price for the money.** Every euro takes away the same points on whatever day it is spent. Each day is then put
   together on its own, and the price goes up or down until the whole trip fits the budget. Parts, days and beds are
   exchanged at the end, for a few rounds, while the trip gets better.

## Decision

Option 4. Half a day, a day and a trip go through the same calculation: a list of days, each with its hours and with the
parts that somebody asks for. One evening keeps the search of 0010, which tries them all.

A trip is worth the quality of its parts and of its bed, which counts every night, and these points:

| What                                                                           | Points                                                                       |
| ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| an event, a market or an exhibition, because it does not last                  | 20 more                                                                      |
| something to do in a part of the day, beside nothing at all                    | 50 more                                                                      |
| a meal at a table, beside street food                                          | 40 more at dinner, 20 at lunch                                               |
| a second stop in the evening: an event and a drink                             | a tenth of the quality of the lesser one                                     |
| a meal that is missing                                                         | 1,000 less, times the size of the trip                                       |
| a place where they have already been                                           | 100 less, 25 at breakfast                                                    |
| a cuisine, or a kind of visit, that comes back more often than it is common    | 25 less each time                                                            |
| two stops of the same day that are alike                                       | 25 less                                                                      |
| more than 750 metres on foot between two stops                                 | 10 less for every km, 5 from the bed and back to it                          |
| more than half an hour of waiting after dinner, or a dinner moved for a show   | 1 less for every five minutes                                                |
| a part of a day, or the bed, that takes more than its usual share of the money | 6 less for every hundredth beyond it, times the size of the trip             |
| more than a tenth of the money left                                            | 1 less for every hundredth of what such a trip usually costs, times its size |

The size of a trip is how many evenings it is worth: its parts and its nights, divided by the three parts of an evening.
The usual shares are 45 hundredths for a night and 55 for a day. Of the money of a day 5 hundredths go to breakfast, 10
to the morning, 20 to lunch, 10 to the afternoon, 35 to dinner and 20 to the evening, and a part can take a tenth of a
day more.

A meal weighs so much that it is never skipped to save money: it is missing only when nothing is open, or near enough.
Nobody goes twice to the same museum or to the same event. A bar for breakfast can come back every day, and a restaurant
only where there is nothing better, as in a village. The rules of 0010 on the budget, on what is closed and on the data
of a city hold here too, and the hours of its meals are data as well.

**A trip stops spending** at one and a half times what such a trip usually costs there, and at three times for whoever
asks to spend more: beyond that, the budget is money left, and the app says so (P6).

**The four other proposals** look for something else: a place loses 50 points for every trip it is already in, and what
is like it up to 25. A trip is proposed only when at least a quarter of its places are new.

**The suggestions are those of 0010:** the smallest budget that works, at most 30% more when it would change the trip,
an earlier dinner that catches an event, and what could take the place of a stop or of the bed. For a small budget there
is one more: how many nights fit in it.

## What was measured

**The sums are right, and the trip is nearly always the best one.** A separate program, with its own hours, distances
and points, tried every trip in 12,000 small made-up cities, from one to three days. In 10,199 of them there is at least
one: the search always found one that keeps the rules and the budget, and in 96 cases out of 100 it was the best. In 99
out of 100 it was less than 45 points below, which is less than having something to do in one more part of a day. At
every change, the tests compare the search with every trip of 60 smaller cities.

**What changes from the prototype.** In Bologna, on the same places, with 276 requests from one to seven nights:

|                                   | prototype | now |
| --------------------------------- | --------- | --- |
| quality of the bed, from 0 to 100 | 92        | 89  |
| quality of lunches and dinners    | 88        | 93  |
| quality of the visits             | 81        | 87  |
| quality of the nights out         | 81        | 84  |
| evenings with something to do     | 97%       | 99% |
| dinners at a table                | 90%       | 92% |
| minutes from a stop to the next   | 16        | 12  |
| rides a day                       | 1.6       | 0.8 |
| part of the budget that is used   | 82%       | 84% |

**With little money the bed pays for the rest.** With up to 160 euros a day for two, its quality goes down from 89
to 69. In exchange the evenings with something to do go up from 85% to 95%, and the dinners at a table from 45% to 59%.

**More money helps up to a point.** A week in Bologna for two, with the bed and the places in the middle of the price
list, costs about 2,300 euros. This is the week of whoever has money for anything, when the trip can spend at most so
many times as much:

| times the usual cost | a week costs | quality of the meals | quality of the bed |
| -------------------- | ------------ | -------------------- | ------------------ |
| 1                    | 2,116 €      | 95                   | 99                 |
| 1.5                  | 3,117 €      | 92                   | 90                 |
| 2                    | 4,155 €      | 83                   | 59                 |
| 3                    | 5,056 €      | 77                   | 24                 |

Two nights and a single day do the same. So the limit is at one and a half: up to there a dearer trip is nearly as good,
and beyond it is worse.

**The other proposals are different, and a little worse.** All five are on one level and none misses a part. In a week
the meals go from 92 to 80 on average, the bed from 89 to 73, the visits from 84 to 63 and the nights out from 82 to 53.
In a small place there can be fewer than five. With eight places of each kind there are 4.8 on average for a day, 4.6
for three and 2.4 for eight; with three of each kind, 2.2 for a day and one for eight.

**It is fast enough.** With 200 places for every part, the first proposal takes less than 0.1 seconds for a day, 0.2 for
three days and 0.7 for a week; the four others 0.3, 0.7 and 2.7 together. With 600 places a week takes 2 seconds, and
the others 8. It is the time of the processor of a laptop, with the just-in-time compiler of Node turned off to be
closer to a phone: a real phone is still to be tried.

## Consequences

- **It is not always the best trip,** and in a real city nobody can say how far it is from it. When each of the 230 beds
  of Bologna is tried in full, three requests out of eight get a better trip, by less than one point in a hundred.
- **The points are chosen, not measured.** They are those of 0010, of the prototype, or in between. What to look at: the
  stops that people swap.
- **The bed is the first to give way** when there is little money. If people swap it often, its points are too few.
- **It goes on foot or by public transport,** as an evening does.
- **A bed with breakfast is worth nothing more** yet: the trip has its breakfast elsewhere, and pays for it.

The code starts from [`propose-trips.helper.ts`](../../core/src/helpers/propose-trips.helper.ts), and the numbers are in
[`constants.ts`](../../core/src/constants.ts).
