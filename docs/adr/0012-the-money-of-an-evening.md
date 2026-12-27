# 0012. More money never buys a cheaper evening, and a free concert is not a cheap one

- **Status:** accepted, 2026-12-27
- **Criteria:** P1, P3, P4, P6

## Context

While the trips of [0011](0011-how-a-trip-is-put-together.md) were being written, two defects came out in the evenings
of [0010](0010-how-an-evening-is-put-together.md).

- **With more money the evening could get cheaper.** On a Tuesday in Bologna, with a pizza, the first evening cost 285
  euros with a budget of 400, and 184 with 4,000. What was left was counted in hundredths of the budget: with 400 euros,
  each euro was worth a quarter of a point; with 4,000, a fortieth. It happened in 23 of the 40 made-up cities of the
  tests.
- **A good concert that is free could lose to a poor drink that costs 20 euros.** Each part was compared with what the
  evening costs. Beside a night out that costs nothing, a normal dinner took too much of the money, and the evening lost
  points for it.

## Options

1. **As in a trip, for the money and for the balance.** One rule for everything. But each part would be compared with
   what there is to spend, and in an evening the bed takes advantage of it: with a budget of one and a quarter times the
   usual cost, bed, dinner and night out get 185, 36 and 46 euros instead of 164, 59 and 58. One level (P3) is there to
   avoid that.
2. **A remedy for each defect.** The money as in a trip, and the balance of 0010 with one more rule for what is free.

## Decision

Option 2.

- **A euro is worth the same whatever the budget.** Beyond a tenth, an evening loses two thirds of a point for every
  hundredth of what such an evening usually costs there, and 3 points for whoever asks to spend more. What it usually
  costs is the sum of the bed, the dinner and the night out in the middle of the price list, without the free ones.
- **An evening stops spending where a trip does:** at one and a half times that cost, and at three times for whoever
  asks to spend more. Beyond that, the budget is money left, and the app says so (P6).
- **A night out counts at least what one usually costs there,** when the parts are compared. A bed of 180 euros with 11
  euros of street food is still out of balance.

So a larger budget can never give a cheaper evening. It adds only evenings that cost more than the old budget, and among
the others the cheaper of two never gains on the dearer.

## What was measured

**The answers are right.** The separate program of 0010, with the new rules, gave the same answers in 4,000 more small
made-up cities. In none of them a budget up to 20 times as large gave a cheaper evening.

**What changes in Bologna.** On the lists and the requests of 0010:

|                                                                | before | now |
| -------------------------------------------------------------- | ------ | --- |
| series of growing budgets where the evening gets cheaper, of 8 | 2      | 0   |
| evenings with a free event, of 524                             | 5      | 17  |
| first evenings on one level, of 76                             | 42     | 44  |
| quality of all the places, from 0 to 100                       | 81     | 81  |
| part of the budget that is used                                | 80%    | 79% |

**Two thirds of a point, and not one as in a trip.** In an evening only the beds go on getting dearer. With one point,
at 400 and 500 euros the bed took too much of the money in 17 evenings out of 24, although there was one on one level
for the same money; with two thirds in 11, as before. From half a point to seven tenths, little changes.

**Beyond one and a half times, dearer is worse.** For a dinner and a night out without a bed, a budget of three times
the usual cost used to buy places worth 84 points. Now a quarter less is spent, and they are worth 90.

**It is faster.** With the lists of 0010 the first evening takes less than a tenth of a second, and the four others
three tenths together.

## Consequences

- **More money is left** when the budget is far more than an evening costs there, above all without a bed. Whoever wants
  to use it asks to spend more. How often that happens says whether the limit is right.
- **The usual cost needs a few places of each kind.** Where there are two beds, it is the price of the dearer one.

The code is in [`purse.helper.ts`](../../core/src/helpers/purse.helper.ts), which the trips use too, and in
[`balance.helper.ts`](../../core/src/helpers/balance.helper.ts).
