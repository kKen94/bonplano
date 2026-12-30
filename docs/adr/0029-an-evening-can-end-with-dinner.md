# 0029. An evening can end with dinner, where there is nothing else to do

- **Status:** accepted, 2026-12-30
- **Criteria:** P5, P7, P8, P17, T5, W1, W3

## Context

Whoever asks for a bed, a dinner and something to do was given evenings with all three, or none
([0010](0010-how-an-evening-is-put-together.md)). The app left a part out only when the whole city had nothing on that
day. With one bar there was one proposal. With a few that close early, or that are too far from every table, it said
that it found nothing, in a town with twenty restaurants.

In a big city nobody notices. In the ten cities of any kind that judge the places of the world
([0028](0028-the-places-of-the-whole-world.md)) it was most of the problem: the open data knows few bars where few
people draw the map, and in many countries there are few to know.

## Options

1. **To leave it as it is.** Whoever lives in a small town switches off "Going out" by themselves, if they think of it.
2. **To count more places as something to do:** cafés, cinemas, clubs. They are not a place for a drink at ten in the
   evening everywhere, and of a cinema the app does not know what is on.
3. **To let every evening end with dinner, for fewer points.** One rule for all. With little money it would save on the
   drink without saying it, in the middle of a city full of bars.
4. **To let it end with dinner only where nothing else fits.** The app proposes what there is, and says what is missing.

## Decision

Option 4.

- **An evening ends with dinner when nothing to do besides it fits, at any price and of any kind,** near enough and open
  long enough, among what the evenings before it do not have. It is then the evening of somebody who did not ask to go
  out, and the points and the money count as for them.
- **Never to save money.** When there is a bar and the budget is too small for it, the app says the smallest one that
  works, as before.
- **Never because of their tastes.** When there is something to do and none of it is what they like, it is up to them to
  change the question, and the page offers it.
- **With few bars the first proposals have them,** and the others end with dinner. The same bar does not come twice.
- **The app says so (T5).** The card and the page of such an evening say that the rest of it is left free, and when
  there is nothing from the first one on, a notice says it above all of them.
- **Whoever asks only for something to do still gets nothing** where there is nothing.

## What was measured

**Where there is something to do, nothing changes.** The calculation of before and this one answered the same 5,004
questions. On Bologna, for six days, all 504 answers are the same. On 750 small made-up cities the evenings of before
are always there, in the same order: 902 answers have more of them, and 598 of those had none. For each of the 902 every
dinner, bed and thing to do was tried, three at a time and with no limit to the money: there was never anything that
could have been proposed.

**Small towns have an evening.** With the places of the open data alone, a bed at 90 euros and 200 euros for two, these
are the cities of any kind that have five evenings, looking up to 15 km from the centre:

|                                                    | with something to do in each | now |
| -------------------------------------------------- | ---------------------------- | --- |
| the ten that made us think of it                   | 4                            | 6   |
| ten more, drawn by lot afterwards                  | 6                            | 7   |
| the ten that made us think of it, but within 3 km  | 3                            | 5   |
| ten more, drawn by lot afterwards, but within 3 km | 2                            | 4   |

**It costs nothing.** To know whether there is anything to do takes a tenth of a millisecond in Bologna, on a laptop,
and 14 milliseconds with 300 beds, 300 dinners and 300 bars that are all closed.

## Consequences

- **An evening that ends with dinner is a lesser one,** and a city that has five of them may have no bar at all. The
  report card of the places of the world shows both numbers.
- **A part of a day that is left free** was already there in the trips ([0011](0011-how-a-trip-is-put-together.md)). Now
  the evenings have it too, and the pages say it with other words: there the money can be the reason, here it is not.
- **What to look at:** in how many evenings, in a city that has bars, the app says that it knows nothing else.

The code starts from [`evening-choices.helper.ts`](../../core/src/helpers/evening-choices.helper.ts).
