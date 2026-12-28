# 0016. Luxury goes up a level all together

- **Status:** accepted, 2026-12-28
- **Criteria:** P3, P4, P6

## Context

Whoever has much money left is offered "luxury" (P6): the app may spend up to three times what an evening usually costs
there, and the money that is left weighs 3 points for every hundredth of that cost instead of two thirds
([0012](0012-the-money-of-an-evening.md)). The balance between the parts went on weighing the 6 points of
[0010](0010-how-an-evening-is-put-together.md).

When the page of the proposals was there to look at, with 900 euros for two in Bologna, one of them was a sandwich of 26
euros and a bed of 748. In an evening only the beds go on getting dearer, so the money went there: it is what P3
forbids.

## Options

1. **Only restaurants, for whoever asks for luxury.** The sandwich goes away. The bed still takes 74 hundredths of the
   money with 600 euros, and 82 with 900.
2. **A heavier balance, for whoever asks for luxury.** Every part goes up together, or the money stays there.

## Decision

Option 2: 24 points for every hundredth out of balance, instead of 6. The page says what luxury leaves, and that nothing
dearer is on the same level. Trips stay as they are: there each part has its own limit, and they were on one level
already.

## What was measured

Five proposals on each of four days in Bologna, for two people who asked for luxury:

| Points       | on one level, with 600 euros | with 900 | share of the bed, with 600 | with 900 | what is spent, of 600 | of 900 |
| ------------ | ---------------------------- | -------- | -------------------------- | -------- | --------------------- | ------ |
| 6, as it was | 0%                           | 5%       | 80%                        | 85%      | 553                   | 821    |
| 12           | 15%                          | 5%       | 63%                        | 84%      | 407                   | 810    |
| 18           | 75%                          | 65%      | 55%                        | 60%      | 335                   | 432    |
| **24**       | 85%                          | 90%      | 55%                        | 55%      | 330                   | 359    |
| 36           | 85%                          | 90%      | 55%                        | 55%      | 330                   | 359    |

With 900 euros the first evening of a Saturday in February is now the dearest restaurant of the city, for 370, with a
bed of 481. On the day when it is closed, the first evening costs 422.

## Consequences

- **Luxury often leaves money.** Where one restaurant is far dearer than the others, there is little to spend on when it
  is closed. The page says it instead of hiding it in the bed.
- **More dear places in the data make luxury better,** more than any other weight: today the guides that are read look
  for what is worth its price.
