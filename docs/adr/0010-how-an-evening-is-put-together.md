# 0010. The best evening is searched for, and the rules of a city are data

- **Status:** accepted, 2026-12-27; [0012](0012-the-money-of-an-evening.md) changes how the money counts, and
  [0016](0016-luxury-goes-up-all-together.md) the balance of luxury; [0017](0017-the-hours-that-nobody-knows.md) says
  when a place without hours is proposed, and [0029](0029-an-evening-can-end-with-dinner.md) when an evening ends with
  dinner
- **Criteria:** P1 to P11, P13, T4, T5, W1, U5, M2

## Context

Somebody types a budget, and says where, when and for how many people. The app has to find a bed, a dinner and something
to do that are good, open, near one another and on one level, and whose total is never above the budget.

A prototype did it for two evenings in Bologna, with the tourist tax, the cover charge and the bus fare of Bologna
written in its code. The app has to do it in any city, on the phone, without a network.

## Options

1. **The best dinner first, then what is near it.** Easy to follow. It spends on the dinner what the bed needed, and
   nobody knows whether there was a better evening.
2. **Every combination of the best few,** as in the prototype. Good with a usual budget. With a small one, what fits is
   not among the best few.
3. **Every evening, without trying the ones that cannot win.** It always finds the best one. The code is harder to
   follow.
4. **An AI model.** Every plan has a cost (M2) and needs a network (U5), and somebody has to check its sums.

## Decision

Option 3. An evening is worth the quality of its parts, each from 0 to 100 beside the places that could stand in for it,
and these points:

| What                                                                        | Points                                                          |
| --------------------------------------------------------------------------- | --------------------------------------------------------------- |
| an event, because it happens only that evening                              | 20 more                                                         |
| a second stop: an event and a drink                                         | up to 10 more, the better it is                                 |
| a place whose opening hours nobody knows                                    | its quality, times how many of its kind are open at that time   |
| a part that takes over 10 hundredths more than its usual share of the money | 6 less for every hundredth beyond those                         |
| more than a tenth of the budget left                                        | 1 less for every hundredth, 6 for whoever asks to spend more    |
| more than 1.5 km on foot                                                    | 10 less for every km                                            |
| more than half an hour of waiting between two stops                         | 1 less for every five minutes                                   |
| something in common with an evening already proposed                        | 25 less: the bed, the style of dinner, what the night out is of |

The usual shares depend on the dinner. With a restaurant they are 45 hundredths for the bed, 35 for the dinner and 20
for the rest; with a pizza 50, 20 and 30; with street food 55, 10 and 35.

An evening is out when it costs a cent more than the budget, when a place is known to be closed for a part of the visit,
or when two stops are more than half an hour apart on foot. Only from the bed and back to it there can be a ride.

**The rules of a city are data.** A tax, a cover charge, a service charge and a fare have the same shape everywhere: a
sum, a part of the price, or both, by price bands and with a limit. Each has the page that says it and the day it was
read. The earliest dinner of a city is data too: it is not the same hour in Seville and in Oslo.

## What was measured

**The answers are right.** A separate program, which has no code in common with this one and tries every evening one by
one, gave the same answers in 1,800 small made-up cities. While the code was being written it found two mistakes, and
each has its test now. At every change, the tests compare the search with every evening of 40 smaller cities.

**What changes from the prototype.** On the same places, with 126 requests:

|                                                         | prototype | now  |
| ------------------------------------------------------- | --------- | ---- |
| evenings on one level                                   | 24%       | 38%  |
| waits of more than 45 minutes between two stops         | 4.6%      | 1.0% |
| evenings that end after one in the morning              | 7%        | 3%   |
| evenings with more than half an hour on foot to go back | 44%       | 39%  |
| quality of the lesser of two stops, from 0 to 100       | 39        | 52   |
| quality of all the places, from 0 to 100                | 83        | 81   |
| part of the budget that is used                         | 84%       | 80%  |

**One level has a price.** With the 3 points of the prototype, one evening in two gave too much to the bed although a
balanced one was there for the same money: 38 of 76, and 21 with 6 points. That is where the last two rows come from. A
free event does not leave its share to the others: when it did, beds of 180 euros came with 11 euros of street food.

**The budget is used when it is worth it.** For two people who want everything, the first evening uses on average 96% of
200 euros, 90% of 300 and 64% of 500: the dearer places are not better enough to be chosen. Whoever asks to spend more
gets to 95% of 300 and 90% of 500.

**It is fast enough.** With 300 beds, 300 dinners, 120 bars and 40 events the first evening takes less than two tenths
of a second, the four others half a second together, and each suggestion less than one. With about three times as many
places, looking for an earlier dinner takes six seconds. It was measured on a laptop, with the just-in-time compiler of
Node turned off to be closer to a phone: a real phone is still to be tried.

**Hours are a real doubt.** On the open map of eleven cities, from 48 to 91 restaurants in 100 are open for the whole of
a dinner at eight, among those whose hours are known, and Sundays and Mondays are nearly always the lowest. In Bologna
the map knows the hours of one restaurant in three. So a place with no hours counts as open three times in four, until
the others of its kind say better.

## Consequences

- **The points are chosen, not measured.** They come from the prototype, whose evenings one person has judged. Only the
  6 points for the balance were compared with others, on two days of one city. What to look at: the stops that people
  swap.
- **Whoever prepares the evening of a city keeps the best few hundred places,** and leaves out the chains, the places
  without a position and those whose price nobody can even estimate.
- **The score of a place ([0007](0007-scoring-without-stars.md)) is not yet its quality from 0 to 100.** What turns one
  into the other will be written with the data of the first city.
- **It goes on foot or by public transport.** In the countryside, where the places are kilometres apart, it finds
  little: whether to ask for a car is still open.
- **It is one evening.** Half a day, a day and a trip will use the same pieces.

The code starts from [`propose-evenings.helper.ts`](../../core/src/helpers/propose-evenings.helper.ts), and the numbers
are in [`constants.ts`](../../core/src/constants.ts).
