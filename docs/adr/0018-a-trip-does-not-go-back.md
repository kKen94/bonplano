# 0018. A trip goes back to a place only where there is no other

- **Status:** accepted, 2026-12-28
- **Criteria:** P5, P7, P12, P15

## Context

In [0011](0011-how-a-trip-is-put-together.md) a place where they have already been costs a trip 100 points, 25 at
breakfast. With little money that is less than what the cheapest place of a city saves. In Bologna, with 90 euros a head
for each night, two in five of the trips of three nights or of a week had the same restaurant more than once. In one of
two nights, for two people with 250 euros, the cheapest one was there every day. The sums were right, and nobody would
follow a plan like that.

## Options

1. **To forbid it.** In a village with two inns, who stays for four days has nothing to eat on two of them.
2. **More points for each return.** Points and euros are on one scale: where a cheap place saves enough, it still comes
   back.
3. **To go back only where there is nothing else:** more points than any other place can be worse by, and a limit to how
   much dearer the other one can be.

## Decision

Option 3.

- **A bar is there once, like a museum and a concert.** The evening can do without a second one.
- **A meal goes back to a place only when no other is open and near enough,** or when every other one is dearer than it
  by more than the usual price of such a meal. A second return weighs more than the first, so two inns are taken in
  turn.
- **A missing meal is still worse than a return.** When all the best beginnings of a day end with a concert after which
  there is no time for dinner, the day is looked for again without that concert.
- **What can take the place of a stop** is never on another day of the trip, unless there is nothing else.
- **The other proposals keep away from what was already proposed.** For every trip that it is already in, a place where
  they eat loses 200 points and anything else 100, instead of 50. A quarter of the places where they eat has to be new,
  and not only a quarter of all the places: with little money, five trips had the same tables and another museum.

## What was measured

In Bologna, for one person and for two, from four dates, the trips with a restaurant that comes back:

| Euros a head for each night | two nights | three nights | a week | now   |
| --------------------------- | ---------- | ------------ | ------ | ----- |
| 90                          | none       | 38%          | 39%    | never |
| 130                         | 3%         | 3%           | 15%    | never |
| 200                         | none       | none         | none   | never |

**It costs little.** The smallest budget for two goes from 373 euros to 374 for three nights, and from 859 to 874 for a
week.

**The trip is still nearly always the best one.** The separate program of 0011, with the new rules, tried every trip in
1,000 small made-up cities. In 863 of them there is one. In three the only trip within the budget goes back to a place,
and the search says that the money is not enough. In the other 860 what it finds always keeps the rules and the budget;
in 95 of a hundred it is the best one, and in 99 it is less than 35 points below.

**No meal is missing** in 3,984 proposals for 800 requests made up at random.

**Two proposals have hardly a place to eat in common.** On 160 requests: none up to three nights, where they had 3 in a
hundred; for a week 6 in a hundred, where they had 11. The last proposals are a little worse for it: the quality of the
fifth goes from 62 to 56 for three nights, and from 49 to 45 for a week. With little money there is less to choose from:
for a week with 90 euros a head for each night they still have 14 in a hundred in common, where they had 37.

**It takes a little longer:** on a laptop, the five proposals for a week take 0.4 seconds instead of 0.3.

## Consequences

- **With the least money the cheapest place is in every proposal.** For two people and two nights 250 euros are enough
  only with it: without, it takes 256.
- **In a small place there are fewer proposals.** From the afternoon of the first day to the one of the fourth there are
  six meals: where there are six places to eat, nothing is left for a second trip.
- **Who would gladly go back somewhere has to do it alone.** The app does not know which place they liked.

The numbers are `BACK_AGAIN`, `NEEDED_POINTS`, `SEEN_BEFORE` and `NEW_ENOUGH`, in
[`constants.ts`](../../core/src/constants.ts).
